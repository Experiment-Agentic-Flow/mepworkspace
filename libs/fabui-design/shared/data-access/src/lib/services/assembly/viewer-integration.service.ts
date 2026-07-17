/**
 * Viewer Integration Service
 *
 * Handles the integration between the Web3D viewer and assembly management.
 * This service bridges viewer events (selection, highlighting) with the assembly facade.
 */

import { Injectable, inject, signal, computed } from '@angular/core';
import { revitUniqueIdToIfcGuid } from '@hcworkspace/fabui-design/shared/util';
import { AssemblyFacade } from '../../+state/assembly/assembly.facade';
import {
  DomainType,
  IFabItem,
  AssemblyStatusType,
  STATUS_COLORS,
  LOOSE_COMPONENTS_COLOR,
  getStatusColor,
  PartType,
} from '../../models/assembly.model';
import { parseWorkPackagesFromPropertySets } from '../../util/parse-work-packages-from-property-sets';
import type { ElementInfo } from './assembly-creation.service';
import { ColorByMode } from '../../models/viewer-state.model';
import { ViewerStateMachineService } from '../viewer/viewer-state-machine.service';

/**
 * Element info extracted from the viewer
 */
export interface ViewerElementInfo {
  id: string; // Internal viewer ID
  externalId: string; // IFC GUID or other external identifier
  modelId: string;
  type?: string;
  domain?: DomainType;
  properties?: Record<string, unknown>;
  boundingBox?: {
    min: { x: number; y: number; z: number };
    max: { x: number; y: number; z: number };
  };
}

/**
 * Selection change event from viewer
 */
export interface SelectionChangeEvent {
  selectedIds: string[];
  elements: ViewerElementInfo[];
}

/**
 * Selection/camera surface of the module-federation viewer (federated mode,
 * integration plan §8.2). Speaks the app's COMPOSITE element ids directly
 * (`<fileId>.trb-<guid>`) — in federated mode entities are GUID-identified,
 * so ids never split into the `modelId + numeric entityId` shape the tarball
 * path groups by. Implemented by `FederatedViewerPortService` (viewer-3d
 * feature lib).
 */
export interface FederatedViewerBridge {
  setSelection(elementIds: readonly string[]): void;
  clearSelection(): void;
  fitToSelection(): void;
  /** Material override (color and/or opacity) for the referenced entities. */
  colorize(elementIds: readonly string[], material: { color?: string; opacity?: number }): void;
  /** Reset material overrides on the referenced entities. */
  resetColors(elementIds: readonly string[]): void;
  /** True per-entity visibility (hides faces AND edges, unlike opacity 0). */
  setVisibility(elementIds: readonly string[], visible: boolean): void;
  /**
   * Composite ids of every GUID-identified entity in a loaded model. Used to
   * enumerate the full element population (ghosting unassigned geometry,
   * computing the silent-filter complement). Empty until the model finishes
   * indexing.
   */
  getEntityIds(modelId: string): Promise<string[]>;
  /** Optional: map legacy numeric composites (`model.trb-123`) to GUID composites. */
  resolveLegacyId?(legacyCompositeId: string): string | undefined;
}

@Injectable({ providedIn: 'root' })
export class ViewerIntegrationService {
  private assemblyFacade = inject(AssemblyFacade);
  private stateMachine = inject(ViewerStateMachineService);

  // Current viewer instance reference (direct/tarball mode)
  private viewerInstance = signal<any>(null);

  // Module-federation viewer bridge (federated viewer mode)
  private federatedBridge: FederatedViewerBridge | null = null;

  /**
   * Trimble Connect file ids of the models currently loaded in the federated
   * viewer. Kept in sync by the viewer component / visibility utils; used to
   * mint composite ids when resolving Revit UniqueIds (see
   * {@link resolveToViewerIds}).
   */
  private loadedFederatedModelIds = new Set<string>();

  /** Element IDs hidden by the silent filter (focus modes). Tracked for cleanup. */
  private silentFilterHiddenIds = new Set<string>();

  /**
   * Ref-count of in-flight programmatic selections. A plain boolean broke when
   * two guarded operations overlapped (or nested): the first to finish cleared
   * the flag while the second was still settling, leaking an unsuppressed echo.
   * Counting keeps the guard raised until EVERY operation has settled.
   */
  private programmaticSelectionDepth = signal(0);

  /**
   * True while any programmatic selection (e.g. assembly highlight, BOM→3D
   * select) is in progress. External consumers (viewer-3d.component) ignore
   * viewer selection events while this is true to avoid a re-entrancy loop
   * where the echoed selection event triggers another selection call.
   * Raise/lower it only through {@link runProgrammaticSelection}.
   */
  readonly isProgrammaticSelection = computed(() => this.programmaticSelectionDepth() > 0);

  /**
   * Run a programmatic selection under the re-entrancy guard. The guard is
   * ref-counted, so nested or overlapping calls each hold it until their own
   * block (including any settle delay awaited inside) completes — unlike the
   * former boolean, which an inner/earlier op could clear too soon.
   */
  async runProgrammaticSelection<T>(block: () => Promise<T> | T): Promise<T> {
    this.programmaticSelectionDepth.update((d) => d + 1);
    try {
      return await block();
    } finally {
      this.programmaticSelectionDepth.update((d) => Math.max(0, d - 1));
    }
  }

  /**
   * "Ghost unassigned" appearance preference (Appearance tab toggle, default
   * off). When on, color-by modes dim the unassigned remainder; when off, only
   * focus/silent-filter states dim it. Read by the color-by apply paths and by
   * {@link ViewerStateMachineService.applyVisualRules}.
   */
  readonly ghostUnassigned = signal<boolean>(false);

  // Current model ID
  private currentModelId = signal<string>('');

  // Element ID mappings (viewer ID <-> external ID)
  private elementMappings = new Map<string, ViewerElementInfo>();

  // Model IDs whose entities should be excluded from selection events
  private nonSelectableModelIds = new Set<string>();

  /** Cached snapshot of all assemblies for element-to-assembly lookup. */
  private cachedAssemblies: IFabItem[] = [];

  constructor() {
    this.assemblyFacade.allAssemblies$.subscribe((assemblies) => {
      this.cachedAssemblies = assemblies;
    });
  }

  // ============================================
  // VIEWER SETUP
  // ============================================

  /**
   * Set the viewer instance for integration
   */
  setViewerInstance(viewer: any, modelId: string): void {
    this.viewerInstance.set(viewer);
    this.currentModelId.set(modelId);

    // Set up viewer event listeners
    this.setupViewerListeners(viewer);
  }

  /**
   * Update the current model ID after a model is loaded in the viewer.
   */
  updateCurrentModelId(modelId: string): void {
    this.currentModelId.set(modelId);
  }

  /** Trimble panel file id (tc-fab-viewer host `modelId`) for the active load. */
  getCurrentModelId(): string {
    return this.currentModelId();
  }

  /**
   * Set the module-federation viewer bridge for selection/camera commands in
   * federated viewer mode. Called by the viewer component when the federated
   * viewer becomes ready (and cleared with `null` on destroy).
   */
  setFederatedBridge(bridge: FederatedViewerBridge | null): void {
    this.federatedBridge = bridge;
  }

  /** Sync the set of models loaded in the federated viewer (file ids). */
  setLoadedFederatedModels(modelIds: Iterable<string>): void {
    const next = new Set(modelIds);
    const previous = this.loadedFederatedModelIds;

    // Drop assembly / work-package data for models that are no longer loaded.
    // The NgRx assembly store outlives the viewer component, so without this a
    // previously-viewed project's seed data lingers after a client-side project
    // switch and pollutes the new project's panel with element ids scoped to an
    // UNLOADED model — the viewer silently drops those refs, so selecting the
    // stale assemblies highlights nothing. Mirrors the clear/unload split in
    // viewer-3d-model-visibility.utils (clear when nothing remains loaded).
    const removed = [...previous].filter((id) => !next.has(id));
    if (removed.length > 0) {
      if (next.size === 0) {
        this.assemblyFacade.clearModelData();
      } else {
        for (const id of removed) {
          this.assemblyFacade.unloadModelData(id);
        }
      }
    }

    this.loadedFederatedModelIds = next;

    // Keep the "current model" consistent with what is actually loaded: when
    // the current model unloads, fall back to another loaded model (or '').
    // Consumers (e.g. work-packages-tab panel sync) key runtime registries on
    // this id (review A7).
    if (!this.loadedFederatedModelIds.has(this.currentModelId())) {
      const [first] = this.loadedFederatedModelIds;
      this.currentModelId.set(first ?? '');
    }
  }

  /**
   * Resolve app/BOM element ids to viewer-selectable composite ids.
   *
   * Composite ids (`<fileId>.trb-<guid|entityId>`) pass through untouched.
   * Revit "Element Unique IDs" (`<episode guid>-<8 hex>`, the id shape BOM rows
   * carry) are converted to IFC GlobalIds via Revit's own export-id derivation
   * and minted against EVERY loaded model — GUIDs are model-scoped and the
   * contract silently skips refs that don't resolve, so best-effort fan-out is
   * correct. Unrecognized ids pass through (best-effort, like the contract).
   *
   * This replaces the connectivity-index `uniqueIdToEntityId` lookup that the
   * BOM→3D path used before the index feed was descoped (decision D8).
   */
  resolveToViewerIds(elementIds: string[]): string[] {
    const out: string[] = [];
    const seen = new Set<string>();
    const push = (id: string): void => {
      if (!seen.has(id)) {
        seen.add(id);
        out.push(id);
      }
    };

    for (const id of elementIds) {
      const guid = revitUniqueIdToIfcGuid(id);
      if (guid === null) {
        // Already a composite id (e.g. "modelId.trb-guid") — pass through.
        if (id.includes('.trb-')) {
          const sep = id.lastIndexOf('.trb-');
          const tail = sep >= 0 ? id.slice(sep + 5) : '';
          // Legacy numeric composite ids can still exist in pre-remap records.
          // Normalize them through the bridge alias map when available so
          // filters compare against the canonical GUID composites returned by
          // getEntityIds().
          if (/^\d+$/.test(tail)) {
            const canonical = this.federatedBridge?.resolveLegacyId?.(id);
            push(canonical ?? id);
          } else {
            push(id);
          }
        } else if (this.loadedFederatedModelIds.size > 0) {
          // Raw IFC GUID — mint composite ids against every loaded model so
          // downstream consumers (toRefs, setVisibility, setSelection) can
          // parse them. Same fan-out logic as the Revit UniqueId branch.
          for (const modelId of this.loadedFederatedModelIds) {
            const composite = `${modelId}.trb-${id}`;
            // Legacy numeric bare ids may still surface from pre-remap records.
            // Normalize them through the alias map when possible so filter
            // comparisons line up with canonical GUID composites.
            if (/^\d+$/.test(id)) {
              const canonical = this.federatedBridge?.resolveLegacyId?.(composite);
              push(canonical ?? composite);
            } else {
              push(composite);
            }
          }
        } else {
          push(id);
        }
        continue;
      }
      if (this.loadedFederatedModelIds.size === 0) {
        // No loaded model to scope the GUID to — keep the raw id (best-effort).
        push(id);
        continue;
      }
      for (const modelId of this.loadedFederatedModelIds) {
        push(`${modelId}.trb-${guid}`);
      }
    }
    return out;
  }

  /**
   * Update the set of model IDs whose entities should be excluded from selection events.
   * Called by the viewer component when demo models with `selectable: false` are loaded/unloaded.
   */
  setNonSelectableModels(modelIds: Set<string>): void {
    this.nonSelectableModelIds = new Set(modelIds);
  }

  /**
   * Set up event listeners on the viewer
   */
  private setupViewerListeners(viewer: any): void {
    if (!viewer) return;

    try {
      // Listen for selection changes - the viewer fires 'selection' event (not 'selectionChanged')
      viewer.addEventListener?.('selection', (event: any) => {
        this.handleSelectionEvent(viewer, event);
      });

      // Also try 'selectionChanged' as fallback for different viewer versions
      viewer.addEventListener?.('selectionChanged', (event: any) => {
        this.handleSelectionChange(event);
      });

      // Listen for object click events
      viewer.addEventListener?.('objectClicked', (event: any) => {
        this.handleObjectClick(event);
      });
    } catch (error) {}
  }

  /**
   * Handle 'selection' event from viewer (new format)
   * The event detail only has {count, origin}, so we need to query the viewer for actual IDs
   */
  private handleSelectionEvent(viewer: any, event: any): void {
    try {
      // Collect the RAW viewer selection with no filtering — we need the full
      // set so we can detect whether any reference-model (non-selectable)
      // entities snuck into the viewer's internal state, and force a resync to
      // strip them. Filtering inline here would hide that state from the
      // resync-decision logic below and leave the viewer visually highlighting
      // reference items the app itself is ignoring.
      const rawSelectedIds: string[] = [];

      const possiblePaths = [
        { path: 'viewer.selection.selectedModels', value: viewer.selection?.selectedModels },
        { path: 'viewer.selectedModels', value: viewer.selectedModels },
        { path: 'viewer._selection', value: viewer._selection },
        { path: 'viewer.state?.selection', value: viewer.state?.selection },
        { path: 'event.detail.selectedModels', value: event?.detail?.selectedModels },
      ];

      for (const { path, value } of possiblePaths) {
        if (value !== undefined) {
          // Probe retained for downstream debugging — intentionally a no-op.
          void path;
        }
      }

      // Method 1: Check if viewer.selection itself is a Map or has selectedModels
      const selectionObj = viewer.selection;
      if (selectionObj) {
        if (selectionObj.selectedModels instanceof Map && selectionObj.selectedModels.size > 0) {
          selectionObj.selectedModels.forEach((entityIds: number[], modelId: string) => {
            if (Array.isArray(entityIds)) {
              for (const entityId of entityIds) {
                rawSelectedIds.push(`${modelId}-${entityId}`);
              }
            }
          });
        } else if (selectionObj instanceof Map && selectionObj.size > 0) {
          selectionObj.forEach((entityIds: number[], modelId: string) => {
            if (Array.isArray(entityIds)) {
              for (const entityId of entityIds) {
                rawSelectedIds.push(`${modelId}-${entityId}`);
              }
            }
          });
        } else if (typeof selectionObj.getSelectedModels === 'function') {
          const selectedModels = selectionObj.getSelectedModels();
          if (selectedModels instanceof Map) {
            selectedModels.forEach((entityIds: number[], modelId: string) => {
              if (Array.isArray(entityIds)) {
                for (const entityId of entityIds) {
                  rawSelectedIds.push(`${modelId}-${entityId}`);
                }
              }
            });
          }
        } else if (typeof selectionObj.get === 'function') {
          if (typeof selectionObj[Symbol.iterator] === 'function') {
            for (const [modelId, entityIds] of selectionObj) {
              if (Array.isArray(entityIds)) {
                for (const entityId of entityIds) {
                  rawSelectedIds.push(`${modelId}-${entityId}`);
                }
              }
            }
          }
        }
      }

      // Method 2: Iterate through models and check their selection state
      if (rawSelectedIds.length === 0) {
        const models = viewer.getModels?.() || [];

        for (const model of models) {
          const modelId = model.modelId || model.id;
          if (!modelId || modelId === 'markup') continue;

          let entityIds: number[] = [];

          if (typeof model.getSelection === 'function') {
            const selection = model.getSelection();
            if (Array.isArray(selection)) {
              entityIds = selection;
            }
          }

          if (entityIds.length === 0 && model.selectedEntities) {
            entityIds = Array.isArray(model.selectedEntities) ? model.selectedEntities : [];
          }

          if (entityIds.length === 0 && selectionObj) {
            const modelSelection = selectionObj[modelId] || selectionObj.get?.(modelId);
            if (modelSelection) {
              entityIds = Array.isArray(modelSelection) ? modelSelection : [];
            }
          }

          for (const entityId of entityIds) {
            rawSelectedIds.push(`${modelId}-${entityId}`);
          }
        }
      }

      // Method 3: Check viewer's internal _api or other internal properties
      if (rawSelectedIds.length === 0) {
        const internalPaths = [
          viewer._api?.selection?.selectedModels,
          viewer.api?.selection?.selectedModels,
          viewer._selection?.selectedModels,
          viewer.viewerApi?.selection?.selectedModels,
        ];

        for (const internal of internalPaths) {
          if (internal instanceof Map && internal.size > 0) {
            internal.forEach((entityIds: number[], modelId: string) => {
              if (Array.isArray(entityIds)) {
                for (const entityId of entityIds) {
                  rawSelectedIds.push(`${modelId}-${entityId}`);
                }
              }
            });
            break;
          }
        }
      }

      this.applySelectionChange(rawSelectedIds);
    } catch (error) {}
  }

  /**
   * Apply a raw viewer selection to the app state.
   *
   * Shared entrypoint for both the new-format `selection` event (which queries
   * the viewer for IDs) and the legacy `selectionChanged` event (which passes
   * IDs on the event detail). Both paths must:
   *  1. Strip non-selectable model entities (e.g. reference models) from the
   *     selection before anything else sees it.
   *  2. Let the state machine apply its own intercept (expand to assembly,
   *     reject clicks outside focus, etc.).
   *  3. Resync the viewer whenever the final set differs from what the viewer
   *     actually has selected, so the visual highlight never disagrees with
   *     the app's selection state.
   *
   * Previously the resync compared the intercepted set against an
   * already-filtered list, so reference-model entities that the viewer
   * highlighted on click were silently accepted by the viewer (no resync was
   * ever triggered to strip them). This method now compares against the raw
   * viewer selection so any non-selectable entities present in the viewer's
   * internal state are always cleared out.
   */
  private applySelectionChange(rawSelectedIds: string[]): void {
    const selectableIds = rawSelectedIds.filter((id) => !this.isNonSelectableElement(id));
    const hadNonSelectable = selectableIds.length !== rawSelectedIds.length;

    const interceptedIds = this.stateMachine.interceptSelection(selectableIds);

    const interceptChangedSet =
      interceptedIds.length !== selectableIds.length ||
      !interceptedIds.every((id, i) => id === selectableIds[i]);

    // Resync the viewer whenever its internal selection disagrees with the
    // final app-level selection. This covers both "state machine expanded /
    // filtered the set" (e.g. click on a part gets promoted to its assembly)
    // and "viewer attempted to select a reference-model entity" (we strip it).
    if (hadNonSelectable || interceptChangedSet) {
      if (interceptedIds.length === 0) {
        this.clearViewerSelection();
      } else {
        void this.selectElementsInViewer(interceptedIds);
      }
    }

    this.assemblyFacade.setSelectedElements(interceptedIds);
    this.syncActiveAssemblyFromSelection(interceptedIds);
  }

  /**
   * True when the composite element id belongs to a model that has been
   * flagged as non-selectable (reference models, demo read-only overlays).
   */
  private isNonSelectableElement(elementId: string): boolean {
    const parsed = this.parseElementId(elementId);
    if (!parsed) return false;
    return this.nonSelectableModelIds.has(parsed.modelId);
  }

  // ============================================
  // SELECTION HANDLING
  // ============================================

  /**
   * Handle selection change from viewer (legacy `selectionChanged` event).
   * Delegates to {@link applySelectionChange} so the non-selectable filter and
   * viewer-resync rules stay identical to the primary `selection` event path.
   */
  private handleSelectionChange(event: any): void {
    try {
      const selectedIds: string[] = event.detail?.selectedIds || event.selectedIds || [];
      this.applySelectionChange(selectedIds);
    } catch (error) {}
  }

  /**
   * Find the assembly that contains any of the selected element IDs and set it
   * as the active assembly in the store. Clears active assembly when nothing matches.
   */
  private syncActiveAssemblyFromSelection(elementIds: string[]): void {
    if (elementIds.length === 0) {
      this.assemblyFacade.setActiveAssembly(null);
      return;
    }

    const selectedSet = new Set(elementIds);
    let bestMatch: IFabItem | null = null;
    let bestOverlap = 0;

    for (const assembly of this.cachedAssemblies) {
      if (!assembly.itemIds?.length) continue;
      let overlap = 0;
      for (const id of assembly.itemIds) {
        if (selectedSet.has(id)) overlap++;
      }
      if (overlap > bestOverlap) {
        bestOverlap = overlap;
        bestMatch = assembly;
      }
    }

    this.assemblyFacade.setActiveAssembly(bestMatch?.id ?? null);
  }

  /**
   * Handle object click from viewer
   */
  private handleObjectClick(event: any): void {
    try {
      const objectId = event.detail?.objectId || event.objectId;
      if (!objectId) return;

      // Get element info
      const elementInfo = this.elementMappings.get(objectId);
      if (elementInfo) {
      }
    } catch (error) {}
  }

  /**
   * Clear all selections in the 3D viewer (both federated and direct modes).
   */
  clearViewerSelection(): void {
    const viewer = this.viewerInstance();

    if (!viewer && this.federatedBridge) {
      this.federatedBridge.clearSelection();
      return;
    }

    if (viewer?.selection) {
      try {
        viewer.selection.clear();
      } catch (error) {
        console.error('[ViewerIntegration] clearViewerSelection error:', error);
      }
    }
  }

  async selectElementsInViewer(elementIds: string[]): Promise<boolean> {
    if (elementIds.length === 0) return false;

    // ----- Federated (module federation) mode: composite ids pass through -----
    // Must run BEFORE the numeric grouping below: federated element ids carry a
    // GUID after the last '-' (never a numeric entity id), so groupElementsByModel
    // would drop every id and bail out. Revit UniqueIds (BOM rows) are resolved
    // to GUID composites first (idempotent for ids already in composite form).
    if (!this.viewerInstance() && this.federatedBridge) {
      this.federatedBridge.setSelection(this.resolveToViewerIds(elementIds));
      return true;
    }

    const modelGroups = this.groupElementsByModel(elementIds);
    if (modelGroups.size === 0) return false;

    const viewer = this.viewerInstance();

    // ----- Direct (tarball) mode: use viewer.selection API -----
    if (!viewer) {
      return false;
    }

    try {
      const selection = viewer.selection;
      if (!selection) {
        return false;
      }

      // Batch selection: clear then add all model groups at once
      if (typeof selection.change === 'function') {
        selection.change(() => {
          selection.clear();
          for (const [modelId, entityIds] of modelGroups) {
            selection.add(modelId, entityIds);
          }
        });
        return true;
      }

      // Fallback: clear + add without batch wrapper
      if (typeof selection.add === 'function') {
        selection.clear?.();
        for (const [modelId, entityIds] of modelGroups) {
          selection.add(modelId, entityIds);
        }
        return true;
      }

      return false;
    } catch (error) {
      console.error('[ViewerIntegration] selectElementsInViewer error:', error);
      return false;
    }
  }

  /**
   * Highlight connected elements with a distinct color
   */
  async highlightConnectedElements(elementIds: string[]): Promise<void> {
    const viewer = this.viewerInstance();
    const tcFabViewer = document.querySelector('tc-fab-viewer-3d') as any;

    const highlightColor = '#00ff00'; // Green for connected elements

    // Parse elements by model
    const modelGroups = new Map<string, number[]>();
    for (const id of elementIds) {
      const parsed = this.parseElementId(id);
      if (parsed) {
        const existing = modelGroups.get(parsed.modelId) || [];
        existing.push(parsed.entityId);
        modelGroups.set(parsed.modelId, existing);
      }
    }

    try {
      // Try tc-fab-viewer-3d highlight methods
      if (tcFabViewer) {
        // Try setObjectsColor
        if (tcFabViewer.setObjectsColor) {
          for (const [modelId, entityIds] of modelGroups) {
            await tcFabViewer.setObjectsColor(modelId, entityIds, highlightColor);
          }
          return;
        }

        // Try colorize
        if (tcFabViewer.colorize) {
          for (const [modelId, entityIds] of modelGroups) {
            await tcFabViewer.colorize(modelId, entityIds, highlightColor);
          }
          return;
        }
      }

      // Try viewer highlight methods
      if (viewer) {
        if (viewer.setObjectsColor) {
          await viewer.setObjectsColor(elementIds, highlightColor);
          return;
        }

        if (viewer.highlight) {
          await viewer.highlight(elementIds, highlightColor);
          return;
        }

        if (viewer.colorize) {
          await viewer.colorize(elementIds, highlightColor);
          return;
        }
      }
    } catch (e) {
      // highlightConnectedElements error - swallow
    }
  }

  /**
   * Get every renderable element id known to the viewer. Consumers use this as
   * the full element population: color-by modes ghost the ids NOT assigned to
   * any assembly/WP, and the silent filter hides the complement of the focused
   * set (review A3).
   */
  async getAvailableElementIds(): Promise<string[]> {
    const viewer = this.viewerInstance();

    // ----- Federated (module federation) mode -----
    if (!viewer && this.federatedBridge) {
      const allIds: string[] = [];
      for (const modelId of this.loadedFederatedModelIds) {
        try {
          allIds.push(...(await this.federatedBridge.getEntityIds(modelId)));
        } catch {
          // Best-effort per model; a model that fails to enumerate contributes nothing.
        }
      }
      return allIds;
    }

    if (!viewer) {
      return [];
    }

    try {
      const models = viewer.getModels?.() || viewer.models || [];
      if (!models || models.length === 0) {
        return [];
      }

      const allIds: string[] = [];
      for (const model of models) {
        const rawModelId = model.modelId || model.id || 'unknown';
        // Normalize to always include .trb suffix so element IDs match
        // the format produced by buildAssembliesFromDetectedSpools.
        const modelId = rawModelId.endsWith('.trb') ? rawModelId : `${rawModelId}.trb`;

        // web3d Model exposes getEntityIdsWithGeometry() which returns
        // all entity IDs that have renderable geometry — exactly what we
        // need for ghosting / transparency on unassigned elements.
        if (typeof model.getEntityIdsWithGeometry === 'function') {
          const entityIds: number[] = await model.getEntityIdsWithGeometry();
          if (entityIds && entityIds.length > 0) {
            for (const eid of entityIds) {
              allIds.push(`${modelId}-${eid}`);
            }
            continue;
          }
        }

        // Fallback: getVisibleEntityIds (returns currently visible entities)
        if (typeof model.getVisibleEntityIds === 'function') {
          try {
            const entityIds: number[] = await model.getVisibleEntityIds();
            if (entityIds && entityIds.length > 0) {
              for (const eid of entityIds) {
                allIds.push(`${modelId}-${eid}`);
              }
              continue;
            }
          } catch {
            // getVisibleEntityIds may require args; ignore and continue
          }
        }
      }

      return allIds;
    } catch (error) {
      console.error('[ViewerIntegration] getAvailableElementIds error:', error);
      return [];
    }
  }

  /**
   * Simulate a selection in the viewer by manipulating internal state
   * This is a workaround when direct selection APIs are not available
   */
  async simulateViewerSelection(elementIds: string[]): Promise<boolean> {
    const viewer = this.viewerInstance();
    if (!viewer) {
      return false;
    }

    try {
      // Get models to find a valid model ID
      const models = viewer.getModels?.() || viewer.models || [];
      if (models.length === 0) {
        return false;
      }

      const firstModel = models[0];
      const modelId = firstModel.modelId || firstModel.id;

      // Parse element IDs to get numeric entity IDs
      // Element IDs might be in format "modelId-entityId" or just numbers
      const entityIds: number[] = [];
      for (const id of elementIds) {
        // Try to extract numeric part
        const match = String(id).match(/(\d+)/);
        if (match) {
          entityIds.push(parseInt(match[1], 10));
        }
      }

      if (entityIds.length === 0) {
        // If no numeric IDs, generate some random ones for testing
        for (let i = 1; i <= Math.min(elementIds.length, 10); i++) {
          entityIds.push(i * 100 + Math.floor(Math.random() * 100));
        }
      }

      // Try to access the selection manager in various ways
      const selectionManager = viewer.selection || viewer._selection || viewer.selectionManager;

      if (selectionManager) {
        // Try different selection APIs
        const methods = ['select', 'add', 'set', 'setSelection', 'addSelection'];
        for (const method of methods) {
          if (typeof selectionManager[method] === 'function') {
            try {
              await selectionManager[method](modelId, entityIds);
              return true;
            } catch (e) {}
          }
        }

        // Try with selectedModels map
        if (selectionManager.selectedModels instanceof Map) {
          selectionManager.selectedModels.set(modelId, entityIds);

          // Try to trigger UI update
          if (typeof selectionManager.update === 'function') {
            selectionManager.update();
          }
          if (typeof selectionManager.refresh === 'function') {
            selectionManager.refresh();
          }
          if (typeof selectionManager.emit === 'function') {
            selectionManager.emit('change');
          }

          // Also try viewer-level refresh
          if (typeof viewer.render === 'function') {
            viewer.render();
          }
          if (typeof viewer.refresh === 'function') {
            viewer.refresh();
          }

          return true;
        }
      }

      // Try to call selection directly on the model
      if (firstModel) {
        const modelMethods = ['select', 'setSelection', 'addToSelection', 'selectEntities'];
        for (const method of modelMethods) {
          if (typeof firstModel[method] === 'function') {
            try {
              await firstModel[method](entityIds);
              return true;
            } catch (e) {}
          }
        }
      }

      return false;
    } catch (error) {
      return false;
    }
  }

  // ============================================
  // ELEMENT QUERIES
  // ============================================

  /**
   * Get element information from the viewer
   */
  async getElementInfo(elementId: string): Promise<ViewerElementInfo | null> {
    const viewer = this.viewerInstance();
    if (!viewer) return null;

    try {
      // Check cache first
      if (this.elementMappings.has(elementId)) {
        return this.elementMappings.get(elementId)!;
      }

      // Query viewer for element properties
      const properties = await this.queryElementProperties(viewer, elementId);

      const elementInfo: ViewerElementInfo = {
        id: elementId,
        externalId: (properties?.externalId as string) || elementId,
        modelId: this.currentModelId(),
        type: properties?.type as string | undefined,
        domain: this.inferDomain(properties),
        properties,
        boundingBox: await this.getElementBoundingBox(viewer, elementId),
      };

      // Cache it
      this.elementMappings.set(elementId, elementInfo);

      return elementInfo;
    } catch (error) {
      return null;
    }
  }

  /**
   * Get multiple elements info
   */
  async getElementsInfo(elementIds: string[]): Promise<ViewerElementInfo[]> {
    const results = await Promise.all(elementIds.map((id) => this.getElementInfo(id)));
    return results.filter((r): r is ViewerElementInfo => r !== null);
  }

  /**
   * Resolves {@link ElementInfo} for assembly preview (US-15): one entry per selected id,
   * using live viewer properties when available, otherwise the same fallback shape as the
   * legacy mock (so counts/weights still approximate).
   */
  async getElementInfosForAssemblyPreview(elementIds: string[], fallbackDomain: DomainType): Promise<ElementInfo[]> {
    return Promise.all(
      elementIds.map((id, index) => this.resolveOneAssemblyPreviewElement(id, index, fallbackDomain))
    );
  }

  private async resolveOneAssemblyPreviewElement(
    elementId: string,
    index: number,
    fallbackDomain: DomainType
  ): Promise<ElementInfo> {
    const v = await this.getElementInfo(elementId);
    // Only use live viewer data when it actually returned properties.
    // getElementInfo returns a non-null shell even when the viewer API
    // doesn't support property queries, so checking v alone is not enough.
    if (v?.properties) {
      return this.viewerElementToAssemblyElementInfo(v, fallbackDomain, index);
    }
    return this.fallbackAssemblyPreviewElement(elementId, index, fallbackDomain);
  }

  private viewerElementToAssemblyElementInfo(
    v: ViewerElementInfo,
    fallbackDomain: DomainType,
    index: number
  ): ElementInfo {
    const props = v.properties;
    const domain =
      v.domain !== undefined && v.domain !== DomainType.None ? v.domain : this.inferDomain(props ?? null);
    const effectiveDomain = domain !== DomainType.None ? domain : fallbackDomain;

    return {
      id: v.id,
      externalId: v.externalId,
      domain: effectiveDomain,
      partType: inferPartTypeFromViewerProperties(props),
      boundingBox: v.boundingBox ?? fallbackBoundingBox(index),
      weight: readNumericWeightFromProperties(props),
      connections: [],
      properties: props,
    };
  }

  private fallbackAssemblyPreviewElement(elementId: string, index: number, fallbackDomain: DomainType): ElementInfo {
    const mockProps = generateMockPropertiesForPreview(index, fallbackDomain);
    return {
      id: elementId,
      externalId: elementId,
      domain: fallbackDomain,
      partType: inferPartTypeFromViewerProperties(mockProps),
      boundingBox: fallbackBoundingBox(index),
      weight: mockProps['Weight'] as number | undefined,
      connections: [],
      properties: mockProps,
    };
  }

  // ============================================
  // CONNECTED ELEMENTS FINDER (Pipe System Selector)
  // ============================================

  /**
   * Get all elements connected to the specified element.
   * This is used for the "pipe system selector" feature (press 'R' to select connected).
   *
   * Strategy:
   * 1. Try IFC connectivity data (connectedId in element properties)
   * 2. Fall back to spatial proximity (bounding box intersection)
   *
   * @param selectedId The ID of the selected element
   * @returns Array of connected element IDs (including the selected element)
   */
  async getConnectedElements(selectedId: string): Promise<string[]> {
    const viewer = this.viewerInstance();
    if (!viewer) {
      return [selectedId];
    }

    // Parse the element ID to get model and entity IDs
    const parsed = this.parseElementId(selectedId);

    // Debug: Log available viewer APIs
    this.debugViewerApis(viewer);

    // Try to get all entity IDs from the selection map first
    // The selection.selectedModels Map contains model -> Set<entityIds>
    this.getAllEntityIdsFromSelection(viewer, parsed?.modelId);

    // Get element info for the selected element
    const elementInfo = await this.getElementInfo(selectedId);

    // Get all available element IDs - try multiple methods
    let allElementIds = await this.getAvailableElementIds();

    // If standard method failed, try alternative enumeration
    if (allElementIds.length <= 1) {
      allElementIds = await this.enumerateModelEntities(viewer, parsed?.modelId);
    }

    // If still no luck and we have entity count from model, generate IDs
    if (allElementIds.length <= 1 && parsed?.modelId) {
      const entityIds = await this.enumerateByEntityCount(viewer, parsed.modelId, parsed.entityId);
      if (entityIds.length > 0) {
        allElementIds = entityIds;
      }
    }

    if (allElementIds.length <= 1) {
      // Try using viewer's box selection or spatial query if available
      if (elementInfo?.boundingBox) {
        const boxSelectResults = await this.findElementsByExpandedBoundingBox(viewer, elementInfo);
        if (boxSelectResults.length > 0) {
          return boxSelectResults;
        }
      }

      // Last resort: try to find nearby entities by ID proximity
      if (parsed?.entityId) {
        const nearbyIds = await this.findNearbyEntitiesByIdRange(viewer, parsed.modelId, parsed.entityId);
        if (nearbyIds.length > 1) {
          return nearbyIds;
        }
      }

      return [selectedId];
    }

    // Try IFC connectivity first (if available in properties)
    const connectedByIfc = await this.findConnectedByIfcData(
      selectedId,
      allElementIds,
      elementInfo || { id: selectedId, externalId: selectedId, modelId: parsed?.modelId || '' }
    );
    if (connectedByIfc.length > 1) {
      return connectedByIfc;
    }

    // Fall back to spatial proximity
    if (elementInfo) {
      const connectedBySpatial = await this.findConnectedBySpatialProximity(elementInfo, allElementIds);
      return connectedBySpatial;
    }

    return [selectedId];
  }

  /**
   * Get all entity IDs from the viewer's selection.selectedModels Map
   */
  private getAllEntityIdsFromSelection(viewer: any, targetModelId?: string): string[] {
    const allIds: string[] = [];

    try {
      if (viewer.selection?.selectedModels instanceof Map) {
        viewer.selection.selectedModels.forEach((entitySet: any, modelId: string) => {
          if (targetModelId && modelId !== targetModelId) {
            return;
          }

          if (entitySet instanceof Set) {
            entitySet.forEach((entityId: any) => {
              allIds.push(`${modelId}-${entityId}`);
            });
          } else if (Array.isArray(entitySet)) {
            entitySet.forEach((entityId: any) => {
              allIds.push(`${modelId}-${entityId}`);
            });
          }
        });
      }
    } catch (e) {
      // Error getting IDs from selection - swallow
    }

    return allIds;
  }

  /**
   * Enumerate entities by finding the model and checking its entity count
   */
  private async enumerateByEntityCount(viewer: any, modelId: string, selectedEntityId: number): Promise<string[]> {
    const allIds: string[] = [];

    try {
      const models = viewer.getModels?.() || viewer.models || [];

      // Find the actual model (not markup)
      const targetModel = models.find((m: any) => {
        const mId = m.modelId || m.id;
        // Check various matching patterns
        return mId === modelId || modelId.startsWith(mId) || mId.startsWith(modelId.replace('.trb', ''));
      });

      if (!targetModel) {
        return allIds;
      }

      const entityCount = targetModel.entityCount || targetModel.objectCount || targetModel.count;

      if (entityCount && entityCount > 0) {
        // Generate IDs around the selected entity
        const startId = Math.max(1, selectedEntityId - 500);
        const endId = Math.min(entityCount, selectedEntityId + 500);

        for (let i = startId; i <= endId; i++) {
          allIds.push(`${modelId}-${i}`);
        }
      }
    } catch (e) {
      // Error in enumerateByEntityCount - swallow
    }

    return allIds;
  }

  /**
   * Find nearby entities by checking IDs in a range around the selected entity
   * This uses spatial proximity on nearby entity IDs to find connected elements
   */
  private async findNearbyEntitiesByIdRange(viewer: any, modelId: string, selectedEntityId: number): Promise<string[]> {
    const selectedElementId = `${modelId}-${selectedEntityId}`;
    const foundIds: string[] = [selectedElementId];

    try {
      // First, get the bounding box of the selected element (with logging)
      const selectedBounds = await this.getElementBoundingBoxDirect(viewer, modelId, selectedEntityId, true);

      if (!selectedBounds) {
        // Fallback: just return nearby IDs without spatial check
        return this.generateNearbyEntityIds(modelId, selectedEntityId, 100);
      }

      // Search nearby entity IDs and check if they're spatially connected
      const tolerance = 1.0; // Tolerance for spatial proximity
      const searchRange = 200; // Check +/- 200 entity IDs
      const connected = new Set<string>([selectedElementId]);
      const toProcess: Array<{ id: string; bounds: any }> = [{ id: selectedElementId, bounds: selectedBounds }];
      const checked = new Set<number>([selectedEntityId]);

      while (toProcess.length > 0 && connected.size < 150) {
        const current = toProcess.shift()!;

        // Parse current entity ID
        const currentParsed = this.parseElementId(current.id);
        if (!currentParsed) continue;

        // Check nearby entity IDs for spatial proximity
        for (let offset = -searchRange; offset <= searchRange; offset++) {
          const candidateEntityId = currentParsed.entityId + offset;
          if (candidateEntityId <= 0 || checked.has(candidateEntityId)) continue;

          checked.add(candidateEntityId);
          const candidateElementId = `${modelId}-${candidateEntityId}`;

          // Get bounding box for candidate
          const candidateBounds = await this.getElementBoundingBoxDirect(viewer, modelId, candidateEntityId);
          if (!candidateBounds) continue;

          // Check if bounding boxes intersect or are very close
          if (this.boundingBoxesIntersect(current.bounds, candidateBounds, tolerance)) {
            connected.add(candidateElementId);
            toProcess.push({ id: candidateElementId, bounds: candidateBounds });
          }

          // Limit search to prevent long waits
          if (checked.size > 500) {
            break;
          }
        }

        if (checked.size > 500) break;
      }

      const result = Array.from(connected);
      return result;
    } catch (e) {
      // Fallback to nearby IDs
      return this.generateNearbyEntityIds(modelId, selectedEntityId, 50);
    }
  }

  /**
   * Get bounding box directly from viewer for a specific entity
   */
  private async getElementBoundingBoxDirect(
    viewer: any,
    modelId: string,
    entityId: number,
    logAttempts = false
  ): Promise<{ min: { x: number; y: number; z: number }; max: { x: number; y: number; z: number } } | null> {
    const fullId = `${modelId}-${entityId}`;

    try {
      // Method 1: viewer.getObjectBounds with full element ID
      if (viewer.getObjectBounds) {
        try {
          const bounds = await viewer.getObjectBounds(fullId);
          if (bounds?.min && bounds?.max) {
            return { min: bounds.min, max: bounds.max };
          }
        } catch (e) {
          // getObjectBounds(fullId) failed
        }
      }

      // Method 2: viewer.getObjectBounds with just entity ID
      if (viewer.getObjectBounds) {
        try {
          const bounds = await viewer.getObjectBounds(entityId);
          if (bounds?.min && bounds?.max) {
            return { min: bounds.min, max: bounds.max };
          }
        } catch (e) {
          // getObjectBounds(entityId) failed
        }
      }

      // Method 3: Try getting bounds through model reference
      const models = viewer.getModels?.() || [];
      for (const model of models) {
        const mId = model.modelId || model.id;

        if (model.getObjectBounds) {
          try {
            const bounds = await model.getObjectBounds(entityId);
            if (bounds?.min && bounds?.max) {
              return { min: bounds.min, max: bounds.max };
            }
          } catch (e) {
            // model.getObjectBounds failed
          }
        }

        if (model.getBounds) {
          try {
            const bounds = await model.getBounds(entityId);
            if (bounds?.min && bounds?.max) {
              return { min: bounds.min, max: bounds.max };
            }
          } catch (e) {
            // model.getBounds failed
          }
        }

        // Try getBoundingBox
        if (model.getBoundingBox) {
          try {
            const bounds = await model.getBoundingBox(entityId);
            if (bounds?.min && bounds?.max) {
              return { min: bounds.min, max: bounds.max };
            }
          } catch (e) {
            // model.getBoundingBox failed
          }
        }

        // Try getEntity then bounds
        if (model.getEntity) {
          try {
            const entity = await model.getEntity(entityId);
            if (entity?.bounds || entity?.boundingBox) {
              const bounds = entity.bounds || entity.boundingBox;
              if (bounds?.min && bounds?.max) {
                return { min: bounds.min, max: bounds.max };
              }
            }
          } catch (e) {
            // model.getEntity failed
          }
        }
      }

      // Method 4: Try tc-fab-viewer-3d wrapper
      const tcFabViewer = document.querySelector('tc-fab-viewer-3d') as any;
      if (tcFabViewer) {
        if (tcFabViewer.getObjectBounds) {
          try {
            const bounds = await tcFabViewer.getObjectBounds(modelId, entityId);
            if (bounds?.min && bounds?.max) {
              return { min: bounds.min, max: bounds.max };
            }
          } catch (e) {
            // tcFabViewer.getObjectBounds failed
          }
        }

        // Try getting viewer from tc-fab-viewer-3d
        const innerViewer = tcFabViewer.viewer || tcFabViewer._viewer;
        if (innerViewer && innerViewer !== viewer && innerViewer.getObjectBounds) {
          try {
            const bounds = await innerViewer.getObjectBounds(fullId);
            if (bounds?.min && bounds?.max) {
              return { min: bounds.min, max: bounds.max };
            }
          } catch (e) {
            // innerViewer.getObjectBounds failed
          }
        }
      }

      return null;
    } catch (e) {
      return null;
    }
  }

  /**
   * Generate a list of nearby entity IDs without spatial verification
   */
  private generateNearbyEntityIds(modelId: string, centerEntityId: number, count: number): string[] {
    const ids: string[] = [];
    const half = Math.floor(count / 2);

    for (let offset = -half; offset <= half; offset++) {
      const entityId = centerEntityId + offset;
      if (entityId > 0) {
        ids.push(`${modelId}-${entityId}`);
      }
    }

    return ids;
  }

  /**
   * Debug: Log available viewer APIs to console (no-op in production)
   */
  private debugViewerApis(_viewer: any): void {
    // Debug logging disabled
  }

  /**
   * Parse element ID to extract model ID and entity ID
   * Format: "modelId-entityId" e.g., "vTCSBht6P4s.trb-379"
   */
  private parseElementId(elementId: string): { modelId: string; entityId: number } | null {
    // Try to match pattern: modelId-entityId where entityId is numeric
    const match = elementId.match(/^(.+)-(\d+)$/);
    if (match) {
      return {
        modelId: match[1],
        entityId: parseInt(match[2], 10),
      };
    }
    return null;
  }

  /**
   * Get a specific model by ID from the viewer
   */
  private getModelById(viewer: any, modelId: string): any | null {
    const models = viewer.getModels?.() || viewer.models || [];
    const model = models.find((m: any) => {
      const mId = m.modelId || m.id || m._id;
      // Bidirectional .trb matching: handle both cases where the search key
      // or the viewer's model ID may or may not have the .trb suffix.
      return mId === modelId || mId === `${modelId}.trb` || (modelId.endsWith('.trb') && mId === modelId.slice(0, -4));
    });
    if (!model && !this._modelLookupLogged) {
      this._modelLookupLogged = true;
    }
    return model;
  }
  private _modelLookupLogged = false;

  /**
   * Alternative method to enumerate all entities from the model
   */
  private async enumerateModelEntities(viewer: any, targetModelId?: string): Promise<string[]> {
    const allIds: string[] = [];

    try {
      const models = viewer.getModels?.() || viewer.models || [];

      for (const model of models) {
        const modelId = model.modelId || model.id || 'model';

        // Skip markup models
        if (String(modelId).toLowerCase().includes('markup')) {
          continue;
        }

        // If targetModelId specified, only process that model
        if (targetModelId && modelId !== targetModelId && !targetModelId.startsWith(modelId)) {
          continue;
        }

        // Try to get entity count and iterate
        const entityCount = model.entityCount || model.objectCount || model.count;

        if (entityCount && entityCount > 0) {
          // Try to access entities directly
          if (model.entities && typeof model.entities[Symbol.iterator] === 'function') {
            let count = 0;
            for (const entity of model.entities) {
              const entityId = entity.id || entity.entityId;
              if (entityId !== undefined) {
                allIds.push(`${modelId}-${entityId}`);
                count++;
                if (count >= 2000) break;
              }
            }
          }

          // Try forEach on entities
          if (allIds.length === 0 && model.entities?.forEach) {
            model.entities.forEach((entity: any, index: number) => {
              const entityId = entity?.id || entity?.entityId || index;
              allIds.push(`${modelId}-${entityId}`);
              return allIds.length < 2000;
            });
          }

          // Try getting entities by index (starting from 1)
          if (allIds.length === 0 && model.getEntity) {
            for (let i = 1; i <= Math.min(entityCount, 2000); i++) {
              try {
                const entity = await model.getEntity(i);
                if (entity) {
                  allIds.push(`${modelId}-${i}`);
                }
              } catch {
                // Skip invalid entity
              }
            }
          }

          // If no other method worked, just generate IDs based on count
          if (allIds.length === 0) {
            for (let i = 1; i <= Math.min(entityCount, 2000); i++) {
              allIds.push(`${modelId}-${i}`);
            }
          }
        }

        // Try TrimBim-specific API
        if (allIds.length === 0 && model.trimbim) {
          const trimbim = model.trimbim;
          if (trimbim.getEntityIds) {
            const ids = await trimbim.getEntityIds();
            allIds.push(...ids.map((id: any) => `${modelId}-${id}`));
          }
        }

        // Try to access model's internal data
        if (allIds.length === 0) {
          const internalKeys = ['_entities', '_objects', 'objectIds', 'entityIds', '_data', 'data'];
          for (const key of internalKeys) {
            const data = model[key];
            if (data) {
              if (Array.isArray(data)) {
                data.slice(0, 2000).forEach((item: any, index: number) => {
                  const id = item?.id || item?.entityId || item || index + 1;
                  allIds.push(`${modelId}-${id}`);
                });
              } else if (data instanceof Map || data instanceof Set) {
                let count = 0;
                data.forEach((item: any) => {
                  if (count < 2000) {
                    const id = typeof item === 'object' ? item?.id || item?.entityId : item;
                    allIds.push(`${modelId}-${id}`);
                    count++;
                  }
                });
              }
              if (allIds.length > 0) break;
            }
          }
        }
      }
    } catch (e) {
      // Error enumerating entities - swallow
    }

    return allIds;
  }

  /**
   * Try to find elements by expanding the bounding box and using viewer's spatial query
   */
  private async findElementsByExpandedBoundingBox(viewer: any, selectedInfo: ViewerElementInfo): Promise<string[]> {
    if (!selectedInfo.boundingBox) {
      return [];
    }

    const foundIds: string[] = [selectedInfo.id];
    const bb = selectedInfo.boundingBox;

    // Expand bounding box significantly to find nearby elements
    const expansion = 10; // Expand by 10 units in each direction
    const expandedBox = {
      min: { x: bb.min.x - expansion, y: bb.min.y - expansion, z: bb.min.z - expansion },
      max: { x: bb.max.x + expansion, y: bb.max.y + expansion, z: bb.max.z + expansion },
    };

    try {
      // Try various box selection APIs
      if (viewer.getEntitiesInBox && typeof viewer.getEntitiesInBox === 'function') {
        const entities = await viewer.getEntitiesInBox(expandedBox);
        if (entities && entities.length > 0) {
          foundIds.push(...entities.map((e: any) => e.id || e.entityId || String(e)));
        }
      }

      if (foundIds.length === 1 && viewer.selectByBox && typeof viewer.selectByBox === 'function') {
        const selected = await viewer.selectByBox(expandedBox);
        if (selected && selected.length > 0) {
          foundIds.push(...selected.map((e: any) => e.id || e.entityId || String(e)));
        }
      }

      if (foundIds.length === 1 && viewer.boxSelect && typeof viewer.boxSelect === 'function') {
        const selected = await viewer.boxSelect(expandedBox);
        if (selected && selected.length > 0) {
          foundIds.push(...selected.map((e: any) => e.id || e.entityId || String(e)));
        }
      }

      // Try using scene's query methods
      if (foundIds.length === 1 && viewer.scene?.queryByBounds) {
        const results = await viewer.scene.queryByBounds(expandedBox);
        if (results && results.length > 0) {
          foundIds.push(...results.map((e: any) => e.id || e.entityId || String(e)));
        }
      }
    } catch (e) {
      // Error in box selection - swallow
    }

    return [...new Set(foundIds)]; // Remove duplicates
  }

  /**
   * Find connected elements using IFC connectivity data.
   * Uses "Element Unique ID" and "Connection connected object ID-X" properties
   * found in the "Data" property set.
   */
  private async findConnectedByIfcData(
    selectedId: string,
    allElementIds: string[],
    selectedInfo: ViewerElementInfo
  ): Promise<string[]> {
    const viewer = this.viewerInstance();
    if (!viewer) return [selectedId];

    // Get the model for property queries
    const models = viewer.getModels?.() || [];
    const model = models.find((m: any) => {
      const id = m.modelId || m.id;
      return id && !id.includes('markup');
    });

    if (!model || !model.getProperties) {
      return [selectedId];
    }

    const parsed = this.parseElementId(selectedId);
    if (!parsed) {
      return [selectedId];
    }

    // Build a map of Element Unique ID -> entity ID
    // We need to query all elements to build this map
    const uniqueIdToEntityId = new Map<string, number>();
    const entityIdToUniqueId = new Map<number, string>();
    const entityIdToConnectedIds = new Map<number, string[]>();

    // Start by getting properties for the selected element
    const selectedProps = await this.getElementPropertiesFromModel(model, parsed.entityId);
    if (!selectedProps) {
      return [selectedId];
    }

    const selectedUniqueId = this.extractElementUniqueId(selectedProps);
    if (!selectedUniqueId) {
      return [selectedId];
    }

    // Get connected IDs for the selected element
    const selectedConnectedIds = this.extractConnectionIds(selectedProps);

    uniqueIdToEntityId.set(selectedUniqueId, parsed.entityId);
    entityIdToUniqueId.set(parsed.entityId, selectedUniqueId);
    entityIdToConnectedIds.set(parsed.entityId, selectedConnectedIds);

    // BFS to find all connected elements
    const connectedEntityIds = new Set<number>([parsed.entityId]);
    const toProcess = [...selectedConnectedIds];
    const processedUniqueIds = new Set<string>([selectedUniqueId]);

    // We need to scan all elements to find which ones match the connected IDs
    // First, let's get properties for a range of entity IDs to build our map
    const maxEntityId = 1000; // Scan up to this many entities

    for (let entityId = 1; entityId <= maxEntityId && toProcess.length > 0; entityId++) {
      try {
        const props = await this.getElementPropertiesFromModel(model, entityId);
        if (!props) continue;

        const uniqueId = this.extractElementUniqueId(props);
        if (!uniqueId) continue;

        // Store the mapping
        uniqueIdToEntityId.set(uniqueId, entityId);
        entityIdToUniqueId.set(entityId, uniqueId);

        // Check if this element's unique ID is one we're looking for
        const idx = toProcess.indexOf(uniqueId);
        if (idx !== -1) {
          // Found a connected element!
          toProcess.splice(idx, 1);
          connectedEntityIds.add(entityId);
          processedUniqueIds.add(uniqueId);

          // Get this element's connections and add any new ones to process
          const connectedIds = this.extractConnectionIds(props);
          entityIdToConnectedIds.set(entityId, connectedIds);

          for (const connId of connectedIds) {
            if (!processedUniqueIds.has(connId) && !toProcess.includes(connId)) {
              toProcess.push(connId);
            }
          }
        }
      } catch (e) {
        // Skip entities that don't exist
      }
    }

    // Convert entity IDs back to full element IDs
    const result = Array.from(connectedEntityIds).map((entityId) => `${parsed.modelId}-${entityId}`);

    return result;
  }

  /**
   * Get element properties from the model
   */
  private async getElementPropertiesFromModel(model: any, entityId: number): Promise<any[] | null> {
    try {
      if (model.getProperties) {
        return await model.getProperties(entityId);
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  /**
   * Extract Element Unique ID from property sets
   */
  private extractElementUniqueId(propertySets: any[]): string | null {
    for (const pset of propertySets) {
      if (pset.name === 'Data' && Array.isArray(pset.properties)) {
        for (const prop of pset.properties) {
          if (prop.name === 'Element Unique ID' && prop.value && prop.value !== 'N/A') {
            return prop.value;
          }
        }
      }
    }
    return null;
  }

  /**
   * Extract Connection IDs from property sets
   * Looks for "Connection connected object ID-1" through "-4"
   */
  private extractConnectionIds(propertySets: any[]): string[] {
    const connectedIds: string[] = [];

    for (const pset of propertySets) {
      if (pset.name === 'Data' && Array.isArray(pset.properties)) {
        for (const prop of pset.properties) {
          if (prop.name.startsWith('Connection connected object ID-') && prop.value && prop.value !== 'N/A') {
            connectedIds.push(prop.value);
          }
        }
      }
    }

    return connectedIds;
  }

  /**
   * Extract a specific Connection ID (1 or 2) from property sets
   */
  private extractConnectionIdByIndex(propertySets: any[], index: number): string | null {
    for (const pset of propertySets) {
      if (pset.name === 'Data' && Array.isArray(pset.properties)) {
        for (const prop of pset.properties) {
          if (prop.name === `Connection connected object ID-${index}` && prop.value && prop.value !== 'N/A') {
            return prop.value;
          }
        }
      }
    }
    return null;
  }

  /**
   * Extract connected element IDs from element properties
   */
  private extractConnectedIds(properties: Record<string, unknown>): string[] {
    const connectedIds: string[] = [];

    // Common property names for connectivity
    const connectivityProps = [
      'connectedId',
      'connectedIds',
      'connectedToId',
      'connectedTo',
      'connectorIds',
      'connectors',
      'linkedElements',
      'linkedIds',
      'connections',
      'connectionIds',
      'relatedElements',
    ];

    for (const propName of connectivityProps) {
      const value = properties[propName];
      if (!value) continue;

      if (typeof value === 'string') {
        // Could be comma-separated or single ID
        const ids = value
          .split(/[,;|]/)
          .map((s) => s.trim())
          .filter(Boolean);
        connectedIds.push(...ids);
      } else if (Array.isArray(value)) {
        for (const item of value) {
          if (typeof item === 'string') {
            connectedIds.push(item);
          } else if (typeof item === 'object' && item !== null) {
            // Could be { id: 'xxx' } or { elementId: 'xxx' }
            const id = (item as any).id || (item as any).elementId || (item as any).connectedId;
            if (id) connectedIds.push(String(id));
          }
        }
      }
    }

    return connectedIds;
  }

  /**
   * Extract system name from element properties
   */
  private extractSystemName(properties: Record<string, unknown>): string | null {
    const systemProps = [
      'systemName',
      'system',
      'systemId',
      'systemType',
      'pipingSystem',
      'ductSystem',
      'hvacSystem',
      'Pset_PipingSystem',
      'Pset_DuctSystem',
    ];

    for (const propName of systemProps) {
      const value = properties[propName];
      if (value && typeof value === 'string' && value.trim()) {
        return value.trim();
      }
    }

    return null;
  }

  /**
   * Find connected elements using spatial proximity (bounding box intersection).
   * This is a fallback when IFC connectivity data is not available.
   *
   * Uses flood-fill algorithm:
   * 1. Start with selected element's bounding box
   * 2. Find all elements of same domain that intersect or are within tolerance
   * 3. Repeat for newly found elements
   */
  private async findConnectedBySpatialProximity(
    selectedInfo: ViewerElementInfo,
    allElementIds: string[]
  ): Promise<string[]> {
    if (!selectedInfo.boundingBox) {
      return [selectedInfo.id];
    }

    const connected = new Set<string>([selectedInfo.id]);
    const toProcess: ViewerElementInfo[] = [selectedInfo];
    const processed = new Set<string>();

    // Tolerance for proximity check (in model units - typically inches or mm)
    // Use a small tolerance to catch elements that are very close but not exactly touching
    const tolerance = 0.5;

    // Limit processing
    const maxIterations = 200;
    let iterations = 0;

    // Pre-filter elements to only those of the same domain (for performance)
    const sameDomainIds: string[] = [];
    const domainToCheck = selectedInfo.domain;

    // If domain is known, filter by domain; otherwise check all MEP elements
    for (const elementId of allElementIds) {
      if (elementId === selectedInfo.id) continue;

      // Quick check - if we already know the domain from cache
      const cached = this.elementMappings.get(elementId);
      if (cached) {
        if (domainToCheck === DomainType.None || cached.domain === DomainType.None || cached.domain === domainToCheck) {
          sameDomainIds.push(elementId);
        }
      } else {
        // Unknown domain, include it for now
        sameDomainIds.push(elementId);
      }
    }

    while (toProcess.length > 0 && iterations < maxIterations) {
      iterations++;
      const current = toProcess.shift()!;

      if (processed.has(current.id) || !current.boundingBox) {
        continue;
      }
      processed.add(current.id);

      // Find elements that intersect or are within tolerance
      for (const otherId of sameDomainIds) {
        if (connected.has(otherId) || processed.has(otherId)) {
          continue;
        }

        // Get element info (with bounding box)
        const otherInfo = await this.getElementInfo(otherId);
        if (!otherInfo?.boundingBox) {
          continue;
        }

        // Check domain compatibility
        if (
          domainToCheck !== DomainType.None &&
          otherInfo.domain !== DomainType.None &&
          otherInfo.domain !== domainToCheck
        ) {
          continue;
        }

        // Check if bounding boxes intersect or are within tolerance
        if (this.boundingBoxesIntersect(current.boundingBox, otherInfo.boundingBox, tolerance)) {
          connected.add(otherId);
          toProcess.push(otherInfo);
        }

        // Limit to prevent excessive results
        if (connected.size >= 150) {
          break;
        }
      }

      if (connected.size >= 150) {
        break;
      }
    }

    return Array.from(connected);
  }

  /**
   * Check if two bounding boxes intersect or are within tolerance of each other
   */
  private boundingBoxesIntersect(
    box1: { min: { x: number; y: number; z: number }; max: { x: number; y: number; z: number } },
    box2: { min: { x: number; y: number; z: number }; max: { x: number; y: number; z: number } },
    tolerance: number = 0
  ): boolean {
    // Expand boxes by tolerance
    const box1Expanded = {
      min: { x: box1.min.x - tolerance, y: box1.min.y - tolerance, z: box1.min.z - tolerance },
      max: { x: box1.max.x + tolerance, y: box1.max.y + tolerance, z: box1.max.z + tolerance },
    };

    // Check for intersection using AABB test
    return (
      box1Expanded.min.x <= box2.max.x &&
      box1Expanded.max.x >= box2.min.x &&
      box1Expanded.min.y <= box2.max.y &&
      box1Expanded.max.y >= box2.min.y &&
      box1Expanded.min.z <= box2.max.z &&
      box1Expanded.max.z >= box2.min.z
    );
  }

  /**
   * Query element properties from viewer
   */
  private async queryElementProperties(viewer: any, elementId: string): Promise<Record<string, unknown> | null> {
    try {
      // Try to get properties from viewer API
      if (viewer.getObjectProperties) {
        return await viewer.getObjectProperties(elementId);
      }

      if (viewer.getProperties) {
        return await viewer.getProperties(elementId);
      }

      return null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Get element bounding box from viewer.
   *
   * Priority order (highest confidence first):
   * 1. tc-fab-viewer-3d.getObjectBounds(modelId, entityId) — separate args, typed API
   * 2. viewer.getObjectBounds(fullId) — legacy/fallback
   * 3. null → caller uses fallbackBoundingBox
   */
  private async getElementBoundingBox(
    viewer: any,
    elementId: string
  ): Promise<ViewerElementInfo['boundingBox'] | undefined> {
    const parsed = this.parseElementId(elementId);

    // Method 1: tc-fab-viewer-3d custom element (separate modelId + entityId args)
    if (parsed) {
      const tcFabViewer = document.querySelector('tc-fab-viewer-3d') as any;
      if (tcFabViewer?.getObjectBounds) {
        try {
          const bounds = await tcFabViewer.getObjectBounds(parsed.modelId, parsed.entityId);
          if (bounds?.min && bounds?.max) {
            return { min: bounds.min, max: bounds.max };
          }
        } catch (_) {
          // fall through
        }
      }

      // Method 1b: inner Web3DViewer exposed on the element
      const innerViewer = tcFabViewer?.viewer ?? tcFabViewer?._viewer;
      if (innerViewer?.getObjectBounds) {
        try {
          const bounds = await innerViewer.getObjectBounds(parsed.modelId, parsed.entityId);
          if (bounds?.min && bounds?.max) {
            return { min: bounds.min, max: bounds.max };
          }
        } catch (_) {
          // fall through
        }
      }
    }

    // Method 2: viewer.getObjectBounds(fullId) — older single-string signature
    if (viewer?.getObjectBounds) {
      try {
        const bounds = await viewer.getObjectBounds(elementId);
        if (bounds?.min && bounds?.max) {
          return { min: bounds.min, max: bounds.max };
        }
      } catch (_) {
        // fall through
      }
    }

    return undefined;
  }

  /**
   * Infer domain from element properties
   */
  private inferDomain(properties: Record<string, unknown> | null): DomainType {
    if (!properties) return DomainType.None;

    const category = (properties.category as string)?.toLowerCase() || '';
    const ifcType = (properties.ifcType as string)?.toLowerCase() || '';

    // Check for pipe/piping
    if (category.includes('pipe') || ifcType.includes('pipe') || category.includes('plumbing')) {
      return DomainType.Pipe;
    }

    // Check for duct/hvac
    if (
      category.includes('duct') ||
      ifcType.includes('duct') ||
      category.includes('air') ||
      category.includes('hvac')
    ) {
      return DomainType.Duct;
    }

    // Check for electrical/conduit
    if (
      category.includes('conduit') ||
      category.includes('cable') ||
      category.includes('electrical') ||
      ifcType.includes('conduit') ||
      ifcType.includes('cable')
    ) {
      return DomainType.Electrical;
    }

    return DomainType.None;
  }

  // ============================================
  // ASSEMBLY VISUALIZATION
  // ============================================

  /**
   * Highlight elements with a temporary color override (visual feedback, not
   * permanent coloring — cleared by {@link clearHighlights}).
   */
  async highlightElements(elementIds: string[], color?: string): Promise<void> {
    if (elementIds.length === 0) return;

    // ----- Federated (module federation) mode -----
    if (!this.viewerInstance() && this.federatedBridge) {
      const ids = this.resolveToViewerIds(elementIds);
      if (ids.length === 0) return;
      this.federatedBridge.colorize(ids, { color: color || this.SELECTION_HIGHLIGHT_COLOR });
      for (const id of ids) {
        this.highlightedElementIds.add(id);
      }
      return;
    }

    const viewer = this.viewerInstance();

    if (!viewer) {
      return;
    }

    try {
      const highlightColor = color || '#ffaa00'; // Default highlight color

      // Get all models in the viewer
      const models = viewer.getModels();

      if (!models || models.length === 0) {
        return;
      }

      // For each model, try to find and highlight the entities
      for (const model of models) {
        if (!model || !model.root) {
          continue;
        }

        // TODO: This is where we need to traverse the model's scene graph
        // and find entities by their IDs (elementIds are like "revit-805")
        // Then change their materials to create a highlight effect.
        //
        // This requires understanding the web3d model structure.
        // For now, we'll log that we need to implement this.
      }
    } catch (error) {}
  }

  /**
   * Clear highlights applied by {@link highlightElements}. In federated mode
   * this resets ONLY the highlighted elements and re-applies any color-by
   * color they carried before the highlight overrode it.
   */
  async clearHighlights(): Promise<void> {
    // ----- Federated (module federation) mode -----
    if (!this.viewerInstance() && this.federatedBridge) {
      if (this.highlightedElementIds.size === 0) return;
      const ids = Array.from(this.highlightedElementIds);
      this.highlightedElementIds.clear();
      this.federatedBridge.resetColors(ids);

      // Restore prior color-by colors the highlight temporarily overwrote.
      const byColor = new Map<string, string[]>();
      for (const id of ids) {
        const priorColor = this.colorizedElements.get(id);
        if (!priorColor) continue;
        const bucket = byColor.get(priorColor);
        if (bucket) {
          bucket.push(id);
        } else {
          byColor.set(priorColor, [id]);
        }
      }
      for (const [priorColor, colorIds] of byColor) {
        this.federatedBridge.colorize(colorIds, { color: priorColor });
      }
      return;
    }

    const viewer = this.viewerInstance();
    if (!viewer) return;

    try {
      if (viewer.clearHighlights) {
        await viewer.clearHighlights();
      } else if (viewer.resetObjectsColor) {
        await viewer.resetObjectsColor();
      }
    } catch (error) {}
  }

  /**
   * Isolate elements (hide everything else)
   */
  async isolateElements(elementIds: string[]): Promise<void> {
    // ----- Federated (module federation) mode: true isolate via the silent
    // filter (hides the complement; restored by showAllElements). -----
    if (!this.viewerInstance() && this.federatedBridge) {
      const ids = this.resolveToViewerIds(elementIds);
      if (ids.length === 0) return;
      await this.applyFilter(ids);
      return;
    }

    const viewer = this.viewerInstance();
    if (!viewer) return;

    try {
      if (viewer.isolateObjects) {
        await viewer.isolateObjects(elementIds);
      } else if (viewer.showOnly) {
        await viewer.showOnly(elementIds);
      }
    } catch (error) {}
  }

  // ============================================
  // ELEMENT VISIBILITY (TRUE HIDE — removes edges too)
  // ============================================

  /**
   * Truly hide elements by toggling the web3d model-level visibility flag.
   * Unlike `setCustomMaterial({opacity:0})`, this removes both surfaces
   * AND edges from the render passes.
   *
   * Falls back to opacity-based hiding for viewers
   * that do not expose `setVisibility`.
   */
  async hideElements(elementIds: string[]): Promise<void> {
    if (elementIds.length === 0) return;

    // --- Federated (module federation) mode: true visibility toggle ---
    if (!this.viewerInstance() && this.federatedBridge) {
      this.federatedBridge.setVisibility(elementIds, false);
      return;
    }

    const modelGroups = this.groupElementsByModel(elementIds);
    const viewer = this.viewerInstance();

    if (!viewer) return;

    for (const [modelId, entityIds] of modelGroups) {
      const model = this.getModelById(viewer, modelId);
      if (!model) continue;

      // Prefer true visibility toggle (hides edges + faces)
      if (typeof model.setVisibility === 'function') {
        try {
          await model.setVisibility(entityIds, false);
          continue;
        } catch {
          /* fall through */
        }
      }
      if (typeof model.setEntityVisibility === 'function') {
        try {
          await model.setEntityVisibility(entityIds, false);
          continue;
        } catch {
          /* fall through */
        }
      }
      // Last resort: opacity 0 (edges may still show)
      if (typeof model.setCustomMaterial === 'function') {
        await model.setCustomMaterial(entityIds, { opacity: 0 });
      }
    }

    this.requestViewerRedraw(viewer);
  }

  /**
   * Re-show elements previously hidden by `hideElements`.
   * Reverses the visibility flag set by the model API.
   */
  async unhideElements(elementIds: string[]): Promise<void> {
    if (elementIds.length === 0) return;

    // --- Federated (module federation) mode ---
    if (!this.viewerInstance() && this.federatedBridge) {
      this.federatedBridge.setVisibility(elementIds, true);
      return;
    }

    const modelGroups = this.groupElementsByModel(elementIds);
    const viewer = this.viewerInstance();

    if (!viewer) return;

    for (const [modelId, entityIds] of modelGroups) {
      const model = this.getModelById(viewer, modelId);
      if (!model) continue;

      if (typeof model.setVisibility === 'function') {
        try {
          await model.setVisibility(entityIds, true);
          continue;
        } catch {
          /* fall through */
        }
      }
      if (typeof model.setEntityVisibility === 'function') {
        try {
          await model.setEntityVisibility(entityIds, true);
          continue;
        } catch {
          /* fall through */
        }
      }
      // Fallback: reset custom materials (removes the opacity-0 override)
      if (typeof model.resetCustomMaterials === 'function') {
        await model.resetCustomMaterials(entityIds);
      }
    }

    this.requestViewerRedraw(viewer);
  }

  /**
   * Restore elements hidden by a previous `applyFilter` call.
   */
  async showAllElements(): Promise<void> {
    if (this.silentFilterHiddenIds.size === 0) return;

    await this.unhideElements(Array.from(this.silentFilterHiddenIds));
    this.silentFilterHiddenIds.clear();
  }

  /**
   * Apply silent filter — truly hide every element NOT in `visibleElementIds`.
   *
   * Uses the web3d model visibility API to remove both surfaces and edges.
   * Federated mode uses the bridge visibility toggle.
   *
   * @param visibleElementIds Element IDs that should remain visible.
   * @param allElementIds     Full set of known element IDs so we can
   *                          compute the complement to hide.
   */
  async applyFilter(visibleElementIds: string[], allElementIds?: string[]): Promise<void> {
    if (visibleElementIds.length === 0) {
      await this.showAllElements();
      return;
    }

    const all = allElementIds?.length ? allElementIds : await this.getAvailableElementIds();

    // Restore any previous silent-filter hidden elements first
    if (this.silentFilterHiddenIds.size > 0) {
      await this.unhideElements(Array.from(this.silentFilterHiddenIds));
      this.silentFilterHiddenIds.clear();
    }

    // In federated mode, assembly itemIds may be raw IFC GUIDs (e.g.
    // "2WtyWiXibBUhNqJaGfbFsM") while allElementIds are composite IDs
    // ("modelId.trb-2WtyWiXibBUhNqJaGfbFsM"). Compare by extracting the
    // GUID suffix from composite IDs to match against visibleElementIds.
    if (!this.viewerInstance() && this.federatedBridge) {
      const visibleSet = new Set(visibleElementIds);
      // Also add resolved composite forms so callers passing composite IDs work
      const resolved = this.resolveToViewerIds(visibleElementIds);
      for (const id of resolved) visibleSet.add(id);

      const toHide = all.filter((id) => {
        if (visibleSet.has(id)) return false;
        // Extract GUID suffix from composite format "modelId.trb-{guid}"
        const sep = id.indexOf('.trb-');
        if (sep !== -1) {
          const guid = id.substring(sep + 5);
          if (visibleSet.has(guid)) return false;
        }
        return true;
      });

      if (toHide.length > 0) {
        await this.hideElements(toHide);
        for (const id of toHide) {
          this.silentFilterHiddenIds.add(id);
        }
      }
      return;
    }

    // Direct (tarball) mode: compute set difference and hide the complement
    const visibleSet = new Set(visibleElementIds);
    const toHide = all.filter((id) => !visibleSet.has(id));

    if (toHide.length > 0) {
      await this.hideElements(toHide);
      for (const id of toHide) {
        this.silentFilterHiddenIds.add(id);
      }
    }
  }

  /**
   * Web3d `camera.fitToView` 4th argument (passed as `tightness` on the options object).
   * Default is 1; larger values move the camera closer to the bounding volume (less padding).
   *
   * **Tarball / direct `web3d-viewer`:** this is passed on `{ models, tightness }` (see `zoomToElements`).
   * **Federated:** zoom uses the bridge's `fitToSelection()`; the remote applies its own default.
   */
  private static readonly ZOOM_TO_ELEMENTS_TIGHTNESS = 1.15;

  /**
   * Zoom to elements (fit camera to view).
   *
   * The web3d-viewer `camera.fitToView` accepts
   *   { models: Map<modelId, entityId[] | undefined> }
   * to zoom to specific entities. Model IDs are normalized to the loaded
   * model's canonical id (e.g. `.trb` suffix) so the camera API matches
   * the viewer's internal model registry.
   */
  async zoomToElements(elementIds: string[]): Promise<void> {
    if (elementIds.length === 0) return;

    const modelGroups = this.groupElementsByModel(elementIds);
    const viewer = this.viewerInstance();

    // Federated (module federation) mode: select the entities then fit the
    // camera to the selection. Composite ids go through untouched (GUID-based,
    // never in modelGroups). The settle delay keeps the programmatic flag up
    // until the echoed selection-changed event has been suppressed.
    if (!viewer && this.federatedBridge) {
      await this.runProgrammaticSelection(async () => {
        const resolved = this.resolveToViewerIds(elementIds);
        this.federatedBridge!.setSelection(resolved);
        this.assemblyFacade.setSelectedElements(resolved);
        this.federatedBridge!.fitToSelection();
        await new Promise<void>((resolve) => setTimeout(resolve, 300));
        // Keep focus targets visible after a silent-filter hide phase even when
        // GUID-only resolution is incomplete; the port may enrich refs with
        // entityIds from recent selection reports.
        this.federatedBridge!.setVisibility(resolved, true);
      });
      return;
    }

    if (!viewer) return;

    try {
      await this.selectElementsInViewer(elementIds);
      this.assemblyFacade.setSelectedElements(elementIds);

      const normalized = this.normalizeModelGroupsForCamera(viewer, modelGroups);
      const camera = viewer.camera;

      if (!camera?.fitToView) {
        if (typeof viewer.fitToView === 'function') {
          if (normalized.size > 0) {
            try {
              await Promise.resolve(
                viewer.fitToView({
                  models: normalized,
                  tightness: ViewerIntegrationService.ZOOM_TO_ELEMENTS_TIGHTNESS,
                })
              );
              return;
            } catch {
              /* fall through */
            }
          }
          const fromSel = this.buildModelsMapFromViewerSelection(viewer);
          if (fromSel && fromSel.size > 0) {
            try {
              await Promise.resolve(
                viewer.fitToView({
                  models: fromSel,
                  tightness: ViewerIntegrationService.ZOOM_TO_ELEMENTS_TIGHTNESS,
                })
              );
              return;
            } catch {
              /* fall through */
            }
          }
          await Promise.resolve(viewer.fitToView());
        }
        return;
      }

      if (normalized.size === 0) {
        await this.fitCameraToModelsOrSelection(viewer, camera, new Map());
        return;
      }

      await this.fitCameraToModelsOrSelection(viewer, camera, normalized);
    } catch (error) {
      console.error('[ViewerIntegration] zoomToElements error:', error);
    }
  }

  /**
   * Fit the camera to entity bounds. Prefer an explicit models map; if that fails,
   * try the viewer's current selection map. Avoid calling `fitToView()` with no
   * models argument when we intend to frame specific entities — that fits the
   * entire scene (including elements hidden by silent filter).
   */
  private async fitCameraToModelsOrSelection(
    viewer: any,
    camera: any,
    primary: Map<string, number[]>
  ): Promise<void> {
    const fit = camera.fitToView as (arg?: unknown) => unknown | Promise<unknown>;
    const tight = ViewerIntegrationService.ZOOM_TO_ELEMENTS_TIGHTNESS;

    const tryFitModels = async (models: Map<string, number[]>): Promise<boolean> => {
      if (models.size === 0) return false;
      try {
        await Promise.resolve(fit.call(camera, { models, tightness: tight }));
        return true;
      } catch {
        return false;
      }
    };

    await this.awaitViewerStableFrame(viewer);
    if (await tryFitModels(primary)) return;

    let fromSel = this.buildModelsMapFromViewerSelection(viewer);
    if (fromSel && fromSel.size > 0 && (await tryFitModels(fromSel))) return;

    await new Promise<void>((r) => setTimeout(r, 120));
    await this.awaitViewerStableFrame(viewer);
    if (await tryFitModels(primary)) return;
    fromSel = this.buildModelsMapFromViewerSelection(viewer);
    if (fromSel && fromSel.size > 0 && (await tryFitModels(fromSel))) return;

    console.warn('[ViewerIntegration] Could not frame camera to target entities; skipping full-scene fit.');
  }

  private async awaitViewerStableFrame(viewer: any): Promise<void> {
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    if (typeof viewer?.waitForRender === 'function') {
      const w = viewer.waitForRender();
      if (w && typeof (w as PromiseLike<void>).then === 'function') {
        await w;
      }
    } else {
      viewer?.invalidate?.();
    }
  }

  /**
   * Remap model keys to the canonical id returned by `getModels()` so
   * `camera.fitToView({ models })` resolves each model.
   */
  private normalizeModelGroupsForCamera(viewer: any, modelGroups: Map<string, number[]>): Map<string, number[]> {
    const out = new Map<string, number[]>();
    for (const [modelId, entityIds] of modelGroups) {
      const model = this.getModelById(viewer, modelId);
      const key = String(model?.modelId ?? model?.id ?? model?._id ?? modelId);
      const merged = new Set<number>(out.get(key) ?? []);
      for (const e of entityIds) merged.add(e);
      out.set(key, Array.from(merged));
    }
    return out;
  }

  /**
   * Build a `models` map from `viewer.selection.selectedModels` after programmatic select.
   */
  private buildModelsMapFromViewerSelection(viewer: any): Map<string, number[]> | null {
    const out = new Map<string, number[]>();
    try {
      const sel = viewer?.selection?.selectedModels;
      if (!(sel instanceof Map) || sel.size === 0) return null;

      const pushEntity = (raw: unknown, bucket: number[]) => {
        const n = typeof raw === 'number' ? raw : parseInt(String(raw), 10);
        if (!Number.isNaN(n)) bucket.push(n);
      };

      sel.forEach((entitySet: unknown, modelId: string) => {
        const ids: number[] = [];
        if (entitySet instanceof Set) {
          entitySet.forEach((raw) => pushEntity(raw, ids));
        } else if (Array.isArray(entitySet)) {
          entitySet.forEach((raw) => pushEntity(raw, ids));
        }
        if (ids.length === 0) return;

        const model = this.getModelById(viewer, modelId);
        const key = String(model?.modelId ?? model?.id ?? model?._id ?? modelId);
        const merged = new Set<number>(out.get(key) ?? []);
        for (const e of ids) merged.add(e);
        out.set(key, Array.from(merged));
      });
    } catch {
      return null;
    }
    return out.size > 0 ? out : null;
  }

  /**
   * Select elements in the viewer and zoom to fit them
   */
  async selectAndZoomToElements(elementIds: string[]): Promise<void> {
    if (!elementIds.length) return;
    // zoomToElements already selects the entities and mirrors app state under
    // the programmatic-selection guard before fitting the camera. A separate
    // select here only double-sent the selection and leaked an unguarded echo.
    await this.zoomToElements(elementIds);
  }

  // ============================================
  // ASSEMBLY CREATION MODE (delegated to state machine)
  // ============================================

  /**
   * Whether assembly creation mode is currently active.
   */
  isCreationModeActive(): boolean {
    return this.stateMachine.isCreationMode();
  }

  /**
   * Add newly created assembly elements to the assigned (ghosted) set during creation mode.
   * ("Create & Continue" flow). Elements become transparent and non-selectable,
   * but remain visible with their assembly color at reduced opacity.
   */
  async addToCreationModeHiddenElements(elementIds: string[], assemblyColor?: string): Promise<void> {
    if (!this.stateMachine.isCreationMode()) return;

    this.stateMachine.addAssignedElementIds(elementIds);

    if (elementIds.length > 0) {
      const GHOST_OPACITY = 0.25;
      if (assemblyColor) {
        await this.colorizeElements(elementIds, assemblyColor, GHOST_OPACITY);
      } else {
        await this.setElementsGhosted(elementIds);
      }
    }
  }

  /**
   * Exit assembly creation mode — reset ghosted elements and reapply visual rules.
   */
  exitAssemblyCreationMode(_colorByMode: ColorByMode, allAssemblies: IFabItem[], allWorkPackages: IFabItem[]): void {
    this.stateMachine.setAssignedElementIds(new Set());
    this.stateMachine.applyVisualRules(this, allAssemblies, allWorkPackages);
  }

  // ============================================
  // ASSEMBLY HELPERS
  // ============================================

  /**
   * Select an assembly's elements in the 3D viewer.
   * This programmatically selects the elements as if the user clicked them.
   */
  async highlightAssembly(assembly: IFabItem): Promise<void> {
    if (!assembly.itemIds || assembly.itemIds.length === 0) return;

    // Run under the re-entrancy guard so the echoed viewer selection event is
    // suppressed. Without this, the echo would re-enter the selection handler,
    // which may filter/re-select, creating a loop that clears the selection.
    // The guard is ref-counted, so the nested zoomToElements call (tarball
    // path) no longer clears it early.
    await this.runProgrammaticSelection(async () => {
      await this.selectElementsInViewer(assembly.itemIds!);

      // Zoom the camera to fit the selected assembly elements
      if (this.federatedBridge) {
        this.federatedBridge.fitToSelection();
      } else {
        await this.zoomToElements(assembly.itemIds!);
      }

      // Allow a small delay for the viewer to process the selection before
      // re-enabling event handling (viewer events fire asynchronously).
      await new Promise((resolve) => setTimeout(resolve, 500));
    });
  }

  /**
   * Zoom the camera to fit the current selection.
   */
  fitToSelection(): void {
    if (this.federatedBridge) {
      this.federatedBridge.fitToSelection();
      return;
    }
    const viewer = this.viewerInstance();
    const camera = viewer?.camera;
    const fromSel = viewer ? this.buildModelsMapFromViewerSelection(viewer) : null;
    const tight = ViewerIntegrationService.ZOOM_TO_ELEMENTS_TIGHTNESS;
    if (camera && typeof camera.fitToView === 'function') {
      if (fromSel && fromSel.size > 0) {
        void Promise.resolve(
          (camera.fitToView as (a: unknown) => unknown).call(camera, { models: fromSel, tightness: tight })
        );
        return;
      }
      void Promise.resolve((camera.fitToView as () => unknown).call(camera));
    } else if (viewer && typeof viewer.fitToView === 'function') {
      if (fromSel && fromSel.size > 0) {
        void Promise.resolve(viewer.fitToView({ models: fromSel, tightness: tight }));
        return;
      }
      void Promise.resolve(viewer.fitToView());
    }
  }

  /**
   * Isolate a assembly's elements
   */
  async isolateAssembly(assembly: IFabItem): Promise<void> {
    if (!assembly.itemIds || assembly.itemIds.length === 0) return;

    await this.isolateElements(assembly.itemIds);
  }

  /**
   * Zoom to a assembly
   */
  async zoomToAssembly(assembly: IFabItem): Promise<void> {
    if (!assembly.itemIds || assembly.itemIds.length === 0) return;

    await this.zoomToElements(assembly.itemIds);
  }

  // ============================================
  // ELEMENT COLORIZATION
  // ============================================

  /**
   * Request a repaint from the viewer. Required after setCustomMaterial /
   * resetCustomMaterials because continuousRendering is disabled after load.
   *
   * The web3d-viewer element exposes `waitForRender()` which forces a redraw
   * via its internal renderingManager. Falls back to `invalidate()` if present.
   */
  private requestViewerRedraw(viewer?: any): void {
    const v = viewer ?? this.viewerInstance();
    if (!v) return;

    if (typeof v.waitForRender === 'function') {
      v.waitForRender();
    } else if (typeof v.invalidate === 'function') {
      v.invalidate();
    }
  }

  /**
   * Apply opacity to an entire loaded model in one engine call (direct/tarball mode).
   * Uses `setCustomMaterial(null, { opacity })` — null entity list = whole model — matching
   * the fab-3d-viewer ghost/transparency path (direct/tarball mode).
   *
   * @param opacity 0–1 (1 = fully opaque)
   */
  async applyModelOpacity(modelId: string, opacity: number): Promise<void> {
    const viewer = this.viewerInstance();
    if (!viewer) return;

    const model = this.getModelById(viewer, modelId);
    if (!model) return;

    try {
      if (typeof model.setCustomMaterial === 'function') {
        await model.setCustomMaterial(null, { opacity });
      } else if (typeof model.setTransparency === 'function') {
        model.setTransparency(opacity);
      } else {
        return;
      }
      this.requestViewerRedraw(viewer);
    } catch (error) {
      console.error('[ViewerIntegration] applyModelOpacity error:', error);
    }
  }

  /**
   * Convert a CSS hex color string to a web3d-compatible Color object.
   * The web3d engine's setCustomMaterial expects { r, g, b } in 0-1 range,
   * not a CSS string. The federated viewer host does this conversion internally;
   * in tarball (direct) mode we must do it ourselves.
   */
  private hexToWeb3dColor(hex: string): { r: number; g: number; b: number } {
    const clean = hex.replace('#', '');
    const intVal = parseInt(clean, 16);
    return {
      r: ((intVal >> 16) & 255) / 255,
      g: ((intVal >> 8) & 255) / 255,
      b: (intVal & 255) / 255,
    };
  }

  /** Default selection highlight color */
  private readonly SELECTION_HIGHLIGHT_COLOR = '#4da6ff';

  /** Track colorized elements for cleanup */
  private colorizedElements = new Map<string, string>(); // elementId -> color

  /** Elements carrying a temporary highlight override (federated mode). */
  private highlightedElementIds = new Set<string>();

  /**
   * Highlight currently selected elements with selection color
   * This is for visual feedback during selection, not permanent coloring
   */
  async highlightSelection(elementIds: string[]): Promise<void> {
    if (elementIds.length === 0) {
      await this.clearHighlights();
      return;
    }

    await this.highlightElements(elementIds, this.SELECTION_HIGHLIGHT_COLOR);
  }

  /**
   * Group element IDs by model for batch API calls.
   * Element IDs follow format "modelId-entityId" (e.g. "vTCSBht6P4s.trb-379").
   */
  private groupElementsByModel(elementIds: string[]): Map<string, number[]> {
    const modelGroups = new Map<string, number[]>();
    for (const id of elementIds) {
      const parsed = this.parseElementId(id);
      if (parsed) {
        const existing = modelGroups.get(parsed.modelId) || [];
        existing.push(parsed.entityId);
        modelGroups.set(parsed.modelId, existing);
      }
    }
    return modelGroups;
  }

  /**
   * Colorize elements with a specific color and optional opacity (permanent until cleared).
   * Uses the web3d model.setCustomMaterial API (direct mode) or
   * the federated bridge (federated mode).
   *
   * @param opacity 0 = fully transparent (hidden), 1 = fully opaque (default)
   */
  async colorizeElements(elementIds: string[], color: string, opacity?: number): Promise<void> {
    if (elementIds.length === 0) return;

    // ----- Federated (module federation) mode: composite ids pass through -----
    // Before the numeric grouping: federated ids are GUID-composites that
    // groupElementsByModel cannot parse.
    if (!this.viewerInstance() && this.federatedBridge) {
      this.federatedBridge.colorize(elementIds, {
        color,
        ...(opacity !== undefined ? { opacity } : {}),
      });
      for (const elementId of elementIds) {
        this.colorizedElements.set(elementId, color);
      }
      return;
    }

    const modelGroups = this.groupElementsByModel(elementIds);
    if (modelGroups.size === 0) {
      return;
    }

    const viewer = this.viewerInstance();

    // ----- Direct (tarball) mode: use model.setCustomMaterial -----
    if (!viewer) return;

    try {
      const web3dColor = this.hexToWeb3dColor(color);
      const materialProps: Record<string, unknown> = { color: web3dColor };
      if (opacity !== undefined) {
        materialProps['opacity'] = opacity;
      }

      let appliedCount = 0;
      for (const [modelId, entityIds] of modelGroups) {
        const model = this.getModelById(viewer, modelId);
        if (!model) {
          continue;
        }

        if (typeof model.setCustomMaterial === 'function') {
          await model.setCustomMaterial(entityIds, materialProps);
          appliedCount += entityIds.length;
        }
      }

      for (const elementId of elementIds) {
        this.colorizedElements.set(elementId, color);
      }

      this.requestViewerRedraw(viewer);
    } catch (error) {
      console.error('[ViewerIntegration] colorizeElements error:', error);
    }
  }

  /**
   * Clear colors from specific elements (reset to default).
   * Uses the federated bridge or model.resetCustomMaterials (direct).
   */
  async clearElementColors(elementIds: string[]): Promise<void> {
    if (elementIds.length === 0) return;

    // ----- Federated (module federation) mode -----
    if (!this.viewerInstance() && this.federatedBridge) {
      this.federatedBridge.resetColors(elementIds);
      for (const elementId of elementIds) {
        this.colorizedElements.delete(elementId);
      }
      return;
    }

    const modelGroups = this.groupElementsByModel(elementIds);
    const viewer = this.viewerInstance();

    // ----- Direct (tarball) mode -----
    if (!viewer) return;

    try {
      for (const [modelId, entityIds] of modelGroups) {
        const model = this.getModelById(viewer, modelId);
        if (!model) continue;

        if (typeof model.resetCustomMaterials === 'function') {
          await model.resetCustomMaterials(entityIds);
        }
      }

      for (const elementId of elementIds) {
        this.colorizedElements.delete(elementId);
      }

      this.requestViewerRedraw(viewer);
    } catch (error) {
      console.error('[ViewerIntegration] clearElementColors error:', error);
    }
  }

  /**
   * Colorize assembly elements with the assembly's assigned color
   */
  async colorizeAssemblyElements(assembly: IFabItem): Promise<void> {
    if (!assembly.itemIds || assembly.itemIds.length === 0) {
      return;
    }

    const color = assembly.assemblyColor || '#6a6e79';
    await this.colorizeElements(assembly.itemIds, color);
  }

  /**
   * Clear assembly element colors (reset to default)
   */
  async clearAssemblyColors(assembly: IFabItem): Promise<void> {
    if (!assembly.itemIds || assembly.itemIds.length === 0) return;

    await this.clearElementColors(assembly.itemIds);
  }

  /**
   * Colorize all assemblies at once
   */
  async colorizeAllAssemblies(assemblies: IFabItem[]): Promise<void> {
    for (const assembly of assemblies) {
      await this.colorizeAssemblyElements(assembly);
    }
  }

  /**
   * Clear all colorizations (reset all elements to default)
   */
  async clearAllColors(): Promise<void> {
    const elementIds = Array.from(this.colorizedElements.keys());
    if (elementIds.length === 0) return;

    await this.clearElementColors(elementIds);
    this.colorizedElements.clear();
  }

  /**
   * Set elements to a ghosted appearance (grey + semi-transparent).
   * Uses setCustomMaterial to apply both color and opacity in a single call.
   */
  async setElementsGhosted(elementIds: string[]): Promise<void> {
    if (elementIds.length === 0) return;
    const GHOST_COLOR = '#9E9E9E';
    const GHOST_OPACITY = 0.25;

    // ----- Federated (module federation) mode -----
    if (!this.viewerInstance() && this.federatedBridge) {
      this.federatedBridge.colorize(elementIds, { color: GHOST_COLOR, opacity: GHOST_OPACITY });
      for (const elementId of elementIds) {
        this.colorizedElements.set(elementId, GHOST_COLOR);
      }
      return;
    }

    const modelGroups = this.groupElementsByModel(elementIds);
    const viewer = this.viewerInstance();

    // ----- Direct (tarball) mode -----
    if (!viewer) return;

    try {
      const web3dGhostColor = this.hexToWeb3dColor(GHOST_COLOR);
      for (const [modelId, entityIds] of modelGroups) {
        const model = this.getModelById(viewer, modelId);
        if (!model || typeof model.setCustomMaterial !== 'function') continue;

        await model.setCustomMaterial(entityIds, {
          color: web3dGhostColor,
          opacity: GHOST_OPACITY,
        });
      }

      for (const elementId of elementIds) {
        this.colorizedElements.set(elementId, GHOST_COLOR);
      }

      this.requestViewerRedraw(viewer);
    } catch (error) {
      console.error('[ViewerIntegration] setElementsGhosted error:', error);
    }
  }

  /**
   * Reset any transparency/ghosting that was applied to elements.
   * Delegates to clearElementColors which calls resetCustomMaterials.
   */
  private async resetElementsTransparency(elementIds: string[]): Promise<void> {
    await this.clearElementColors(elementIds);
  }

  /**
   * Colorize the model by assembly colors.
   * Each assembly's elements get the assembly's color.
   * When `loosePartIds` is provided (e.g. WP Focus), those IDs are colored with
   * {@link LOOSE_COMPONENTS_COLOR} instead of being ghosted.
   *
   * @param ghostUnassigned When true (default), unassigned elements are ghosted
   *   (grey + semi-transparent). Pass false to leave them at full opacity — used
   *   by the plain AssemblyMode visual rules, where dimming the rest of the model
   *   is not wanted (only focus/silent-filter states and explicit "Color by"
   *   actions ghost the unassigned remainder).
   */
  async colorizeByAssemblies(
    assemblies: IFabItem[],
    allElementIds: string[],
    loosePartIds?: string[],
    ghostUnassigned = true
  ): Promise<void> {
    await this.clearAllColors();
    await this.resetElementsTransparency(allElementIds);

    const assignedIds = new Set<string>();

    // Colorize each assembly's elements
    for (const assembly of assemblies) {
      if (assembly.itemIds && assembly.itemIds.length > 0 && assembly.assemblyColor) {
        await this.colorizeElements(assembly.itemIds, assembly.assemblyColor);
        assembly.itemIds.forEach((id) => assignedIds.add(id));
      }
    }

    const unassignedIds = allElementIds.filter((id) => !assignedIds.has(id));
    if (loosePartIds?.length) {
      const looseSet = new Set(loosePartIds);
      const trueUnassigned = unassignedIds.filter((id) => !looseSet.has(id));
      const looseVisible = unassignedIds.filter((id) => looseSet.has(id));
      if (looseVisible.length > 0) {
        await this.colorizeElements(looseVisible, LOOSE_COMPONENTS_COLOR);
      }
      if (ghostUnassigned && trueUnassigned.length > 0) {
        await this.setElementsGhosted(trueUnassigned);
      }
    } else if (ghostUnassigned && unassignedIds.length > 0) {
      await this.setElementsGhosted(unassignedIds);
    }
  }

  /**
   * Colorize the model by work package colors.
   * Each WP's elements are colored with the WP's own color. This includes:
   *  - Assembly elements (assemblies assigned to the WP)
   *  - Loose part elements (elements directly in the WP, not in any assembly)
   *
   * @param ghostUnassigned When true (default), elements in no WP are ghosted
   *   (grey + semi-transparent). Pass false to leave them at full opacity — see
   *   {@link colorizeByAssemblies} for the rationale (plain WorkPackageMode).
   */
  async colorizeByWorkPackages(
    workPackages: IFabItem[],
    assemblies: IFabItem[],
    allElementIds: string[],
    ghostUnassigned = true
  ): Promise<void> {
    await this.clearAllColors();
    await this.resetElementsTransparency(allElementIds);

    const assignedIds = new Set<string>();

    for (const wp of workPackages) {
      const wpColor = wp.workPackageColor;
      if (!wpColor) continue;

      // Collect all element IDs belonging to this WP
      const wpElementIds: string[] = [];

      // 1. Assembly elements assigned to this WP
      for (const assembly of assemblies) {
        if (assembly.workPackageId === wp.id && assembly.itemIds?.length) {
          wpElementIds.push(...assembly.itemIds);
        }
      }

      // 2. Loose part elements directly in this WP
      if (wp.children) {
        const looseContainer = wp.children.find((c: any) => c.fabItemType === 'loose');
        if (looseContainer?.children) {
          for (const lc of looseContainer.children) {
            if (lc.itemIds) {
              wpElementIds.push(...lc.itemIds);
            }
          }
        }
      }

      if (wpElementIds.length > 0) {
        await this.colorizeElements(wpElementIds, wpColor);
        for (const id of wpElementIds) {
          assignedIds.add(id);
        }
      }
    }

    // Ghost unassigned elements
    const unassignedIds = allElementIds.filter((id) => !assignedIds.has(id));
    if (ghostUnassigned && unassignedIds.length > 0) {
      await this.setElementsGhosted(unassignedIds);
    }
  }

  /**
   * Colorize the model by assembly status.
   * Each assembly's elements get a color from STATUS_COLORS.
   * Elements not assigned to any assembly get the "None" status color.
   */
  async colorizeByStatus(assemblies: IFabItem[], allElementIds: string[]): Promise<void> {
    await this.clearAllColors();
    await this.resetElementsTransparency(allElementIds);

    const assignedIds = new Set<string>();

    // Colorize each assembly's elements by its status
    for (const assembly of assemblies) {
      if (assembly.itemIds && assembly.itemIds.length > 0) {
        const status = assembly.fabDataAssembly?.assemblyStatus || AssemblyStatusType.None;
        const color = getStatusColor(status);
        await this.colorizeElements(assembly.itemIds, color);
        assembly.itemIds.forEach((id) => assignedIds.add(id));
      }
    }

    // Unassigned elements get the "None" status color (not ghosted)
    const unassignedIds = allElementIds.filter((id) => !assignedIds.has(id));
    if (unassignedIds.length > 0) {
      const noneColor = STATUS_COLORS[AssemblyStatusType.None];
      await this.colorizeElements(unassignedIds, noneColor);
    }
  }

  /**
   * Check if an element is currently colorized
   */
  isElementColorized(elementId: string): boolean {
    return this.colorizedElements.has(elementId);
  }

  /**
   * Get the current color of a colorized element
   */
  getElementColor(elementId: string): string | undefined {
    return this.colorizedElements.get(elementId);
  }

  // ============================================
  // ASSEMBLY DATA LOADING
  // ============================================

  /**
   * Get the viewer instance (for use by effects)
   */
  getViewerInstance(): any {
    return this.viewerInstance();
  }

  /**
   * Load assemblies from the model using C2F-style model-level property set querying.
   * This queries the viewer for property sets containing assembly information.
   *
   * NOTE: This is a FALLBACK approach that looks for model-level property sets
   * (FAB_Assembly, FAB_Spool, etc.). The primary approach for detecting pre-existing
   * spools is element-level Spool Tag detection, which is done in AssemblyEffects
   * via ConnectedElementSelectionService.getDetectedSpools().
   *
   * For SysQue models, spool data lives on individual elements as "Spool Tag" in
   * "Identity Data" property sets, which the element-level approach handles.
   */
  async loadAssembliesFromModel(modelId: string): Promise<IFabItem[]> {
    const viewer = this.viewerInstance();
    if (!viewer) {
      return [];
    }

    try {
      // Get models from viewer
      const models = await viewer.getModels?.();
      if (!models || models.length === 0) {
        return [];
      }

      // Find the specific model
      const model = models.find((m: any) => m.modelId === modelId);
      if (!model) {
        return [];
      }

      // C2F-style property set querying
      // Try multiple methods to get property sets from the viewer
      let propertySets: any[] = [];

      // Method 1: Direct getPropertySets call
      if (viewer.getPropertySets && typeof viewer.getPropertySets === 'function') {
        try {
          propertySets = await viewer.getPropertySets(modelId);
        } catch (e) {}
      }

      // Method 2: Query property sets with filter
      if ((!propertySets || propertySets.length === 0) && viewer.queryPropertySets) {
        try {
          propertySets = await viewer.queryPropertySets({
            modelId,
            // Filter for assembly-related property sets
            filter: (pset: any) => {
              const name = (pset.name || pset.setName || '').toLowerCase();
              return name.includes('assembly') || name.includes('spool') || name.includes('fab');
            },
          });
        } catch (e) {}
      }

      // Method 3: Query all property sets and filter manually
      if ((!propertySets || propertySets.length === 0) && viewer.queryPropertySets) {
        try {
          const allPropertySets = await viewer.queryPropertySets({ modelId });
          if (allPropertySets && Array.isArray(allPropertySets)) {
            propertySets = allPropertySets.filter((pset: any) => {
              const name = (pset.name || pset.setName || '').toLowerCase();
              return name.includes('assembly') || name.includes('spool') || name.includes('fab');
            });
          }
        } catch (e) {}
      }

      // Method 4: Try accessing model's property sets directly
      if ((!propertySets || propertySets.length === 0) && (model as any).propertySets) {
        propertySets = (model as any).propertySets;
      }

      // Method 5: Try querying objects and getting their property sets
      if ((!propertySets || propertySets.length === 0) && viewer.getObjects) {
        try {
          const objects = await viewer.getObjects(modelId);
          if (objects && Array.isArray(objects)) {
            // Collect property sets from objects
            const psetMap = new Map<string, any>();
            for (const obj of objects.slice(0, 100)) {
              // Limit to first 100 objects for performance
              if (obj.propertySets && Array.isArray(obj.propertySets)) {
                for (const pset of obj.propertySets) {
                  const name = (pset.name || pset.setName || '').toLowerCase();
                  if (name.includes('assembly') || name.includes('spool') || name.includes('fab')) {
                    const key = pset.id || pset.name || JSON.stringify(pset);
                    if (!psetMap.has(key)) {
                      psetMap.set(key, pset);
                    }
                  }
                }
              }
            }
            propertySets = Array.from(psetMap.values());
          }
        } catch (e) {}
      }

      // Parse property sets into assemblies
      const assemblies = this.parseAssembliesFromPropertySets(propertySets, modelId);

      return assemblies;
    } catch (error) {
      return [];
    }
  }

  /**
   * Parse property sets into IFabItem assembly format (C2F-style)
   * C2F stores assemblies in property sets with specific structure
   */
  private parseAssembliesFromPropertySets(propertySets: any[], modelId: string): IFabItem[] {
    const assemblies: IFabItem[] = [];

    if (!propertySets || propertySets.length === 0) {
      return assemblies;
    }

    // C2F property set naming conventions
    const ASSEMBLY_PSET_NAMES = [
      'FAB_Assembly',
      'FAB_Spool',
      'Assembly',
      'Spool',
      'FAB_AssemblyData',
      'FabricationAssembly',
    ];

    // Filter for assembly-related property sets
    const assemblyPropertySets = propertySets.filter((ps: any) => {
      const name = (ps.name || ps.setName || ps.propertySetName || '').trim();
      if (!name) return false;

      // Check exact matches first
      if (ASSEMBLY_PSET_NAMES.some((n) => name === n || name === `${n}_${modelId}`)) {
        return true;
      }

      // Check case-insensitive partial matches
      const lowerName = name.toLowerCase();
      return (
        lowerName.includes('assembly') ||
        lowerName.includes('spool') ||
        lowerName.includes('fab_') ||
        (lowerName.startsWith('fab') && lowerName.includes('assembly'))
      );
    });

    // Parse each property set into an IFabItem
    for (const pset of assemblyPropertySets) {
      try {
        // C2F property set structure:
        // - properties: object with assembly data
        // - data: alternative property location
        // - values: array of property values
        const properties = pset.properties || pset.data || pset.values || {};

        // Extract assembly ID (C2F uses various field names)
        const assemblyId =
          properties.assemblyId ||
          properties.id ||
          properties.spoolId ||
          properties.guid ||
          pset.id ||
          `assembly-${Date.now()}-${Math.random()}`;

        // Extract name
        const name =
          properties.name ||
          properties.assemblyName ||
          properties.spoolName ||
          properties.displayName ||
          `Assembly ${assemblyId.substring(0, 8)}`;

        // Extract element IDs (C2F stores as comma-separated string or array)
        const elementIds = this.parseElementIds(
          properties.elementIds || properties.elements || properties.elementList || properties.objectIds || []
        );

        // Extract domain/type
        const domain = this.inferDomain(properties);

        // Extract color (C2F uses hex colors)
        const color =
          properties.color ||
          properties.assemblyColor ||
          properties.spoolColor ||
          this.getDefaultColorForDomain(domain);

        // Extract status (C2F status values)
        const status = properties.status || properties.assemblyStatus || properties.spoolStatus || 'None';

        // Extract ready flag
        const ready =
          properties.ready !== undefined ? Boolean(properties.ready) : status !== 'None' && status !== 'Draft';

        // Extract work package ID
        const workPackageId = properties.workPackageId || properties.workPackage || properties.wpId || undefined;

        // Extract metadata
        const createdBy = properties.createdBy || properties.createdByUser || properties.author || undefined;

        const createdDate = properties.createdDate || properties.createdAt || properties.dateCreated || undefined;

        const assembly: IFabItem = {
          fabItemType: 'assembly',
          id: `${modelId}::${String(assemblyId)}`,
          name: String(name),
          domain: domain,
          itemIds: elementIds,
          assemblyColor: String(color),
          fabDataAssembly: {
            ready: ready,
            assemblyStatus: status as any,
          },
          workPackageId: workPackageId ? String(workPackageId) : undefined,
          createdBy: createdBy ? String(createdBy) : undefined,
          createdDate: createdDate ? new Date(createdDate) : undefined,
          modelInfo: {
            modelId: modelId,
            versionId: pset.versionId || '',
            name: pset.modelName || modelId,
            isLoaded: true,
          },
        };

        assemblies.push(assembly);
      } catch (error) {}
    }

    return assemblies;
  }

  /**
   * Get default color for a domain
   */
  private getDefaultColorForDomain(domain: DomainType): string {
    const colorMap: Partial<Record<DomainType, string>> = {
      [DomainType.None]: '#6a6e79',
      [DomainType.Pipe]: '#0063a3',
      [DomainType.Duct]: '#1e8a44',
      [DomainType.Electrical]: '#e87722',
    };
    return colorMap[domain] || '#6a6e79';
  }

  /**
   * Parse element IDs from various formats (C2F-style)
   */
  private parseElementIds(elements: any): string[] {
    if (Array.isArray(elements)) {
      return elements
        .map((el: any) => {
          if (typeof el === 'string') return el;
          return el.id || el.elementId || el.externalId || el.guid || String(el);
        })
        .filter(Boolean);
    }
    if (typeof elements === 'string') {
      // Might be comma-separated, semicolon-separated, or JSON
      try {
        const parsed = JSON.parse(elements);
        if (Array.isArray(parsed)) {
          return parsed.map((el: any) => String(el)).filter(Boolean);
        }
        return [elements];
      } catch {
        // Try comma or semicolon separation
        const separators = [',', ';', '|'];
        for (const sep of separators) {
          if (elements.includes(sep)) {
            return elements
              .split(sep)
              .map((s: string) => s.trim())
              .filter(Boolean);
          }
        }
        return elements.trim() ? [elements.trim()] : [];
      }
    }
    return [];
  }

  /**
   * Load work packages from the model using C2F-style property set querying
   */
  async loadWorkPackagesFromModel(modelId: string): Promise<IFabItem[]> {
    const viewer = this.viewerInstance();
    if (!viewer) {
      return [];
    }

    try {
      // Get models from viewer
      const models = await viewer.getModels?.();
      if (!models || models.length === 0) {
        return [];
      }

      // Find the specific model
      const model = models.find((m: any) => m.modelId === modelId);
      if (!model) {
        return [];
      }

      // C2F-style property set querying for work packages
      let propertySets: any[] = [];

      // Try multiple methods similar to assemblies
      if (viewer.getPropertySets && typeof viewer.getPropertySets === 'function') {
        try {
          propertySets = await viewer.getPropertySets(modelId);
        } catch (e) {
          // Continue to next method
        }
      }

      if ((!propertySets || propertySets.length === 0) && viewer.queryPropertySets) {
        try {
          const allPropertySets = await viewer.queryPropertySets({ modelId });
          if (allPropertySets && Array.isArray(allPropertySets)) {
            propertySets = allPropertySets.filter((pset: any) => {
              const name = (pset.name || pset.setName || '').toLowerCase();
              return (
                name.includes('workpackage') ||
                name.includes('work_package') ||
                name.includes('wp') ||
                (name.includes('fab') && name.includes('work'))
              );
            });
          }
        } catch (e) {
          // Continue
        }
      }

      const workPackages = parseWorkPackagesFromPropertySets(propertySets, modelId);

      return workPackages;
    } catch (error) {
      return [];
    }
  }
}

function fallbackBoundingBox(index: number): NonNullable<ViewerElementInfo['boundingBox']> {
  const lengthMm = MOCK_LENGTHS_MM[index % MOCK_LENGTHS_MM.length];
  return {
    min: { x: index * 0.5, y: 0, z: 0 },
    max: { x: index * 0.5 + lengthMm / 1000, y: 0.15, z: 0.15 },
  };
}

/**
 * Generates realistic-looking placeholder properties for the assembly preview
 * mockup when the viewer API cannot return live IFC property data.
 *
 * Keys intentionally match what readStringProp / formatPartLength look for in
 * the selection-section component so description, material and length all appear.
 */
function generateMockPropertiesForPreview(
  index: number,
  domain: DomainType
): Record<string, unknown> {
  const partType = MOCK_PART_TYPES[index % MOCK_PART_TYPES.length];
  const lengthMm = MOCK_LENGTHS_MM[index % MOCK_LENGTHS_MM.length];

  const isDuct = domain === DomainType.Duct;
  const materials = isDuct ? MOCK_DUCT_MATERIALS : MOCK_PIPE_MATERIALS;
  const material = materials[index % materials.length];

  const descriptions = isDuct ? MOCK_DUCT_DESCRIPTIONS : MOCK_PIPE_DESCRIPTIONS;
  const description = descriptions[index % descriptions.length];

  const category = isDuct ? 'Ducts' : 'Pipes';
  const familyType = `${material} ${partType.charAt(0).toUpperCase()}${partType.slice(1)}`;

  return {
    Description: description,
    Material: material,
    Length: `${lengthMm} mm`,
    category,
    Category: category,
    family: familyType,
    Family: familyType,
    type: partType,
    Weight: Math.round((lengthMm / 1000) * 2.5 * 10) / 10,
  };
}

const MOCK_PART_TYPES = ['straight', 'elbow', 'straight', 'tee', 'straight', 'elbow', 'straight', 'hanger'];

const MOCK_LENGTHS_MM = [3000, 1500, 600, 2400, 900, 1200, 4800, 450, 3600, 750];

const MOCK_DUCT_MATERIALS = ['Galvanized Steel', 'Stainless Steel', 'Aluminum', 'Black Iron'];

const MOCK_PIPE_MATERIALS = ['Copper', 'Carbon Steel', 'PVC / CPVC', 'Stainless Steel (Pipe)', 'Cast Iron'];

const MOCK_DUCT_DESCRIPTIONS = [
  'Rectangular Supply Duct',
  'Elbow 90° Rectangular',
  'Rectangular Return Duct',
  'Tee Branch Supply',
  'Round Spiral Duct',
  'Flexible Duct Connector',
  'Transition Rectangular to Round',
  'Duct Hanger Assembly',
];

const MOCK_PIPE_DESCRIPTIONS = [
  'Pipe Straight Section',
  'Elbow 90° Threaded',
  'Pipe Straight Long',
  'Tee Equal Threaded',
  'Coupling Socket Weld',
  'Reducer Concentric',
  'Pipe Short Nipple',
  'Pipe Hanger Rod Assembly',
];

function readNumericWeightFromProperties(props: Record<string, unknown> | undefined): number | undefined {
  if (!props) return undefined;
  const keys = ['Weight', 'weight', 'Mass', 'mass', 'Estimated weight'];
  for (const k of keys) {
    const v = props[k];
    if (typeof v === 'number' && !Number.isNaN(v)) {
      return v;
    }
    if (typeof v === 'string') {
      const n = parseFloat(v.replace(/[^0-9.-]/g, ''));
      if (!Number.isNaN(n)) {
        return n;
      }
    }
  }
  return undefined;
}

/** Best-effort part typing from Revit/IFC-style property bags for preview UI. */
function inferPartTypeFromViewerProperties(props: Record<string, unknown> | undefined): PartType {
  if (!props) {
    return 'other';
  }
  const parts: string[] = [];
  for (const key of ['category', 'Category', 'family', 'Family', 'type', 'Type', 'name', 'Name', 'ifcType']) {
    const v = props[key];
    if (typeof v === 'string' && v.trim()) {
      parts.push(v.toLowerCase());
    }
  }
  const blob = parts.join(' ');
  if (blob.includes('hanger')) return 'hanger';
  if (blob.includes('elbow')) return 'elbow';
  if (blob.includes('wye')) return 'wye';
  if (blob.includes('tee') || blob.includes('sanitary tee')) return 'tee';
  if (blob.includes('cross')) return 'cross';
  if (blob.includes('transition')) return 'transition';
  if (blob.includes('union')) return 'union';
  if (blob.includes('flange')) return 'flange';
  if (blob.includes('valve')) return 'valve';
  if (blob.includes('cap')) return 'cap';
  if (blob.includes('cable tray') || blob.includes('cabletray')) {
    if (blob.includes('elbow')) return 'channelcabletrayelbow';
    if (blob.includes('tee')) return 'channelcabletraytee';
    return 'cabletray';
  }
  if (blob.includes('straight') || blob.includes('pipe') || blob.includes('duct')) return 'straight';
  return 'other';
}
