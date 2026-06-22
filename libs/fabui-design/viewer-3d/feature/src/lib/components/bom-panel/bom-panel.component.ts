import {
  ChangeDetectionStrategy,
  Component,
  signal,
  computed,
  effect,
  inject,
  input,
  output,
  OnInit,
  OnDestroy,
  AfterViewInit,
  DestroyRef,
  untracked,
  isDevMode,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { take } from 'rxjs';
import {
  ModusWcButtonComponent,
  ModusWcBadgeComponent,
  ModusWcProgressComponent,
  ModusWcIconComponent,
  ModusWcTooltipComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  ViewerIntegrationService,
  AssemblyFacade,
  IFabItem,
  BomStateService,
  BOMGridFilterState,
  ConnectivityIndexService,
  BomViewerBridgeService,
  ModelClassificationService,
} from '@hcworkspace/fabui-design/shared/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import type { FSObject } from 'trimble-connect-sdk';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BomGridComponent } from './bom-grid/bom-grid.component';
import { BOMItem, WorkPackage, Spool, BOMAssembly } from './bom.models';
import { ModelFilterState, hasActiveFilters as hasActiveExternalFilters } from '../model-panel/filters-tab/filter.models';
import { filterModelPanelBomParts } from '../model-panel/model-panel-content/model-panel-content-filter.utils';
import { ModelPanelBomPart } from '../model-panel/model-panel-content/model-panel-content.models';
import { BomDataPayload, BomDataService } from './bom-data.service';
import { BomQueryWorkerService } from './bom-query-worker.service';
import { bomPerfMark, bomPerfMeasure } from './bom-perf';
import { ViewerModelLoadingService } from '../../services/viewer-model-loading.service';
import {
  buildBomCsv,
  buildDetachedWindowConfig,
  downloadTextFile,
  getElementIdsFromBomItems,
  tryInvokeViewerSelectionHost,
} from './bom-panel.utils';

// Cross-window communication message types
const FABUI_DESIGN_SESSION_TOKEN_KEY = 'fabui_design_session_token';
const FABUI_DESIGN_SESSION_TOKEN_HANDOFF_KEY = 'fabui_design_session_token_handoff';
const SESSION_TOKEN_HANDOFF_TTL_MS = 30000;
const BOM_DATA_HANDOFF_KEY = 'fabui_bom_data_handoff';
/** Hide the green "BOM / 3D link ready" strip after this delay once indexing completes. */
const BOM_READY_STRIP_AUTO_HIDE_MS = 3_000;

type MessageType =
  | 'BOM_SELECT'
  | 'BOM_HIGHLIGHT'
  | 'BOM_DATA'
  | 'VIEWER_READY'
  | 'DETACH_REQUEST'
  | 'ATTACH_REQUEST'
  | 'VIEWER_SELECTION'
  | 'BOM_ITEM_CLICKED';

interface WindowMessagePayload {
  items?: BOMItem[];
  workPackages?: WorkPackage[];
  assemblies?: BOMAssembly[];
  spools?: Spool[];
  itemId?: string;
  itemIds?: string[];
  elementIds?: string[];
}

interface WindowMessage {
  type: MessageType;
  payload?: WindowMessagePayload;
}

type ViewerHostElement = Element & Record<string, unknown>;
type ViewerApiElement = Element & { getModels?: () => unknown };

@Component({
  selector: 'fabui-bom-panel',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcBadgeComponent,
    ModusWcProgressComponent,
    ModusWcIconComponent,
    ModusWcTooltipComponent,
    BomGridComponent,
  ],
  templateUrl: './bom-panel.component.html',
  styleUrls: ['./bom-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BomPanelComponent implements OnInit, AfterViewInit, OnDestroy {
  private viewerIntegration = inject(ViewerIntegrationService);
  private connectivityIndex = inject(ConnectivityIndexService);
  private assemblyFacade = inject(AssemblyFacade);
  private bomStateService = inject(BomStateService);
  private bomViewerBridge = inject(BomViewerBridgeService);
  private toastService = inject(MepToastService);
  private bomData = inject(BomDataService);
  private bomQueryWorker = inject(BomQueryWorkerService);
  private modelLoading = inject(ViewerModelLoadingService);
  private destroyRef = inject(DestroyRef);
  private projectsFacade = inject(ProjectsFacade);
  private modelClassification = inject(ModelClassificationService);

  private selectedProjectFromStore = toSignal(this.projectsFacade.selectedProject$, { initialValue: null });
  private tcFilesFromStore = toSignal(this.projectsFacade.filesAndFolders$, { initialValue: [] as FSObject[] });

  /** WPs created in the panels (AssemblyFacade NgRx store). */
  private storeWorkPackages = toSignal(this.assemblyFacade.allWorkPackages$, { initialValue: [] as IFabItem[] });
  /** Assemblies created in the panels (AssemblyFacade NgRx store). */
  private storeAssemblies = toSignal(this.assemblyFacade.allAssemblies$, { initialValue: [] as IFabItem[] });

  // Inputs
  panelLayout = input<'side' | 'bottom'>('side');

  /** Viewer model visibility (from model panel). Used with TC file names to detect visible Corsa loads. */
  modelVisibility = input<Map<string, boolean>>(new Map());

  /**
   * Set only on `/bom-detached` from `?fabricationBom=` (opened from main viewer).
   * When absent, fabrication eligibility falls back to visibility map or loaded-model classification.
   */
  detachedFabricationQuery = input<'1' | '0' | undefined>(undefined);

  // Outputs for parent component communication
  itemSelected = output<BOMItem>();
  itemsHighlighted = output<string[]>();
  panelDetached = output<void>();
  closeRequested = output<void>();

  // State
  bomItems = signal<BOMItem[]>([]);
  /** Latches to true once bomItems first receives data; prevents the DX grid from
   *  mounting with an empty DataSource that immediately gets replaced (race condition). */
  bomGridMountable = signal(false);
  /** WPs from the loaded BOM payload (mock or Westminster). */
  private loadedWorkPackages = signal<WorkPackage[]>([]);
  /** Spools from the loaded BOM payload. */
  private loadedSpools = signal<Spool[]>([]);
  /** Assemblies from the loaded BOM payload. */
  private loadedAssemblies = signal<BOMAssembly[]>([]);

  /**
   * Merged WP list: combines loaded payload WPs with panel-created WPs from the store.
   * Store WPs take precedence (by id) so panel changes are always reflected.
   */
  workPackages = computed<WorkPackage[]>(() => {
    const loaded = this.loadedWorkPackages();
    const storeWps = this.storeWorkPackages();
    if (storeWps.length === 0) return loaded;

    const merged = new Map<string, WorkPackage>();
    for (const wp of loaded) merged.set(wp.id, wp);
    for (const fabItem of storeWps) {
      merged.set(fabItem.id, this.fabItemToWorkPackage(fabItem));
    }
    return Array.from(merged.values());
  });

  /**
   * Merged spool/assembly list: combines loaded payload spools with panel-created assemblies.
   * The grid uses "spool" terminology internally; the UI shows them as "Assembly".
   */
  spools = computed<Spool[]>(() => {
    const loaded = this.loadedSpools();
    const storeAssemblies = this.storeAssemblies();
    if (storeAssemblies.length === 0) return loaded;

    const merged = new Map<string, Spool>();
    for (const sp of loaded) merged.set(sp.id, sp);
    for (const fabItem of storeAssemblies) {
      merged.set(fabItem.id, this.fabItemToSpool(fabItem));
    }
    return Array.from(merged.values());
  });

  assemblies = computed<BOMAssembly[]>(() => {
    const loaded = this.loadedAssemblies();
    const storeAssemblies = this.storeAssemblies();
    if (storeAssemblies.length === 0) return loaded;

    const merged = new Map<string, BOMAssembly>();
    for (const a of loaded) merged.set(a.id, a);
    for (const fabItem of storeAssemblies) {
      merged.set(fabItem.id, this.fabItemToAssembly(fabItem));
    }
    return Array.from(merged.values());
  });

  /**
   * BOM items enriched with WP/assembly info from the panel store.
   * When a panel WP or assembly contains element IDs that match a BOM item's `revitElementIds`,
   * the item's `workPackageId`/`workPackageName` or `spoolId`/`spoolName` fields are stamped.
   */
  readonly enrichedBomItems = computed<BOMItem[]>(() => {
    const items = this.bomItems();
    const storeWps = this.storeWorkPackages();
    const storeAssemblies = this.storeAssemblies();
    if (storeWps.length === 0 && storeAssemblies.length === 0) return items;

    this.connectivityIndex.elementIdMappingCount();
    const entityToUniqueId = this.connectivityIndex.entityIdToUniqueId;

    const wpElementMap = this.buildElementToFabItemMap(storeWps, entityToUniqueId);
    const assyElementMap = this.buildElementToFabItemMap(storeAssemblies, entityToUniqueId);
    if (wpElementMap.size === 0 && assyElementMap.size === 0) return items;

    return items.map((item) => {
      const rids = item.revitElementIds;
      if (!rids?.length) return item;
      let patch: Partial<BOMItem> | null = null;
      for (const rid of rids) {
        if (!item.workPackageId) {
          const wp = wpElementMap.get(rid);
          if (wp) {
            const wpStatus = wp.fabDataWorkPackage?.status as BOMItem['status'];
            patch = { ...patch, workPackageId: wp.id, workPackageName: wp.name, ...(wpStatus ? { status: wpStatus } : {}) };
          }
        }
        if (!item.spoolId) {
          const assy = assyElementMap.get(rid);
          if (assy) {
            patch = { ...patch, spoolId: assy.id, spoolName: assy.name, assemblyId: assy.id, assemblyName: assy.name };
          }
        }
        if (patch?.workPackageId && patch?.spoolId) break;
      }
      return patch ? { ...item, ...patch } : item;
    });
  });

  bomLoading = signal(false);
  bomError = signal<string | null>(null);
  selectedItem = signal<BOMItem | null>(null);
  selectedItems = signal<BOMItem[]>([]);
  isDetached = signal(false);
  autoSelectEnabled = signal(true);

  // Input to control whether to show header (when embedded in model panel, header is handled by parent)
  showHeader = input<boolean>(true);

  /** When set, only BOM items belonging to this mock assembly ID are shown. */
  filterAssemblyId = input<string | null>(null);

  /** When set, only BOM items belonging to this mock work package ID are shown. */
  filterWorkPackageId = input<string | null>(null);

  /**
   * Viewer element IDs (e.g. `"modelId-entityId"`) from a focused assembly or work package.
   * Resolved to Revit Unique IDs via the connectivity index and passed to the grid as a filter.
   */
  filterElementIds = input<string[]>([]);

  /** External filter state from the viewer filter panel. Passed through to the grid when Link to 3D is on. */
  externalFilterState = input<ModelFilterState | undefined>(undefined);

  /**
   * When set (e.g. Focus page after reference overlays are excluded from 3D load), used for Corsa/Westminster
   * BOM schedule loading instead of `ViewerModelLoadingService.getLoadedModels()`.
   */
  scheduleModelsForBom = input<{ modelId: string; modelName: string }[] | undefined>(undefined);

  // Data load info
  dataLoadTime = signal<number>(0);
  itemCount = signal<number>(0);

  /** Westminster rows live in `BomQueryWorkerService`; avoids holding ~4k rows on the main thread. */
  bomUsesWorkerQuery = signal(false);

  /** Fabrication BOM (full schedule) is tied to a visible Corsa-classified model. */
  readonly fabricationBomAllowed = computed(() => {
    const q = this.detachedFabricationQuery();
    if (q === '1') return true;
    if (q === '0') return false;

    void this.modelVisibility();
    void this.tcFilesFromStore();
    void this.modelLoading.hasLoadedModel();

    const pid = this.selectedProjectFromStore()?.id ?? null;
    const vis = this.modelVisibility();
    const files = this.tcFilesFromStore() ?? [];

    // When a schedule override is provided (e.g. focus view navigated from shop floor),
    // always use it as the authoritative model list. hasLoadedFabricationCorsaModel falls
    // back to m.modelName when tcFilesFromStore lacks the entry — crucial because the
    // visibility-map branch (hasVisibleFabricationCorsaModel) only looks up file?.nm and
    // drops to empty string when the file is missing, causing the classification to flip
    // from 'corsa' to 'other' the moment the model finishes loading.
    const scheduleOverride = this.scheduleModelsForBom();
    if (scheduleOverride && scheduleOverride.length > 0) {
      return this.modelClassification.hasLoadedFabricationCorsaModel(pid, scheduleOverride, files);
    }

    if (vis.size > 0) {
      return this.modelClassification.hasVisibleFabricationCorsaModel(pid, vis, files);
    }

    const loaded = this.modelLoading.getLoadedModels();
    return this.modelClassification.hasLoadedFabricationCorsaModel(pid, loaded, files);
  });

  /**
   * Resolves `filterElementIds` (viewer element IDs) to Revit Unique IDs using the connectivity index.
   * Re-evaluates reactively when the connectivity index finishes building.
   */
  readonly focusRevitIdSet = computed(() => {
    const viewerElementIds = this.filterElementIds();
    if (!viewerElementIds.length) return new Set<string>();

    this.connectivityIndex.elementIdMappingCount();
    const entityMap = this.connectivityIndex.entityIdToUniqueId;

    const revitIds = new Set<string>();
    for (const viewerEid of viewerElementIds) {
      const dash = viewerEid.lastIndexOf('-');
      if (dash < 0) continue;
      const entityId = parseInt(viewerEid.slice(dash + 1), 10);
      if (isNaN(entityId)) continue;
      const uniqueId = entityMap.get(entityId);
      if (uniqueId) {
        revitIds.add(uniqueId);
        const sDash = uniqueId.lastIndexOf('-');
        if (sDash >= 0) revitIds.add(uniqueId.slice(sDash + 1));
      }
    }
    return revitIds;
  });

  /**
   * Reactive set of Revit Element IDs that the BOM should show when "Link to 3D" is on.
   *
   * - When external filters are active: only IDs that pass the filter (matches what the 3D viewer shows).
   * - When no external filters: all IDs known to the connectivity index (everything in the model).
   *
   * Uses the same `filterModelPanelBomParts` that the viewer uses so the BOM always mirrors 3D visibility.
   */
  readonly modelElementIdSet = computed(() => {
    this.connectivityIndex.elementIdMappingCount();
    const allModelIds = new Set(this.connectivityIndex.uniqueIdToEntityId.keys());

    const filterState = this.externalFilterState();
    if (!filterState || !hasActiveExternalFilters(filterState)) {
      return allModelIds;
    }

    const items = this.enrichedBomItems();
    if (items.length === 0) return allModelIds;

    const filtered = filterModelPanelBomParts(items as unknown as ModelPanelBomPart[], filterState);
    const visibleIds = new Set<string>();
    for (const part of filtered) {
      const rids = (part as unknown as { revitElementIds?: string[] }).revitElementIds;
      if (rids) {
        for (const rid of rids) {
          if (rid?.trim()) {
            visibleIds.add(rid);
            const dash = rid.lastIndexOf('-');
            if (dash >= 0) visibleIds.add(rid.slice(dash + 1));
          }
        }
      }
    }
    return visibleIds;
  });

  // Debug toolbar (enabled in dev for testing viewer selection)
  viewerSelectedElementIds = signal<string[]>([]);

  // Guard to prevent infinite selection sync loops between BOM and viewer
  private isUpdatingFromBom = false;

  /** After `ready`, strip hides automatically; resets when link state leaves `ready`. */
  readonly bomReadyStripHidden = signal(false);
  private bomReadyStripHideTimer: ReturnType<typeof setTimeout> | null = null;

  // Detached window reference
  private detachedWindow: Window | null = null;
  private messageHandlerBound = this.handleMessage.bind(this);

  private bomLoadInFlight = false;

  constructor() {
    // Set up bidirectional sync with viewer in constructor
    // Subscribe to viewer selection changes through the facade
    this.assemblyFacade.selectedElementIds$.pipe(takeUntilDestroyed()).subscribe((elementIds) => {
      // Track viewer selection for debug toolbar
      this.viewerSelectedElementIds.set(elementIds);

      // Sync to BomStateService for cross-window communication
      this.bomStateService.updateViewerSelection(elementIds);

      // Skip BOM selection update if this was triggered by BOM selection (prevent loop)
      if (this.isUpdatingFromBom) {
        return;
      }

      if (this.autoSelectEnabled()) {
        this.onViewerSelectionChanged(elementIds);
      }
    });

    // Subscribe to BomStateService selection changes (from other windows)
    // This handles selection sync from detached windows
    effect(() => {
      if (this.bomLoading()) {
        return;
      }
      const selectedIds = this.bomStateService.selectedItemIds();
      const items = this.bomItems();

      if (selectedIds.length > 0 && items.length > 0) {
        const idSet = new Set(selectedIds);
        const matchingItems = items.filter((item) => idSet.has(item.id));
        if (matchingItems.length > 0) {
          this.selectedItems.set(matchingItems);
        }
      } else if (selectedIds.length === 0) {
        this.selectedItems.set([]);
      }
    });

    // Subscribe to BomStateService viewer selection changes (from other windows)
    // When viewer selection comes from another window, update BOM selection to match
    effect(() => {
      const viewerElementIds = this.bomStateService.viewerSelectedElementIds();

      // Always update local viewerSelectedElementIds for the debug counter
      // This ensures the counter stays in sync across all windows
      this.viewerSelectedElementIds.set(viewerElementIds);

      if (this.bomLoading()) {
        return;
      }

      const viewerIdSet = new Set(viewerElementIds);

      // Only process BOM selection if we're in a detached window (main window handles viewer selection via facade)
      if (this.isDetached() && viewerElementIds.length > 0 && this.autoSelectEnabled()) {
        const items = this.bomItems();
        const matchingItems = items.filter((item) => {
          if (!item.revitElementIds || item.revitElementIds.length === 0) return false;
          return item.revitElementIds.some((id) => viewerIdSet.has(id));
        });

        if (matchingItems.length > 0) {
          this.selectedItems.set(matchingItems);
          this.bomStateService.updateSelection(matchingItems.map((i) => i.id));
        }
      } else if (this.isDetached() && viewerElementIds.length === 0) {
        // Clear selection when viewer selection is cleared
        this.selectedItems.set([]);
        this.bomStateService.updateSelection([]);
      }
    });

    // Subscribe to BomStateService grid state changes (from other windows)
    // This syncs filter/sort changes across windows
    // The computed signal gridStateFromService will react to changes automatically

    // Reload BOM when a model finishes loading so we can switch from mock → full Westminster asset
    effect(() => {
      if (!this.modelLoading.hasLoadedModel() || !this.fabricationBomAllowed()) {
        return;
      }
      untracked(() => this.loadBOM());
    });

    effect(() => {
      if (this.isDetached()) {
        return;
      }
      if (this.fabricationBomAllowed()) {
        return;
      }
      untracked(() => this.clearBomDisplayState());
    });
  }

  private clearBomDisplayState(): void {
    this.bomLoadInFlight = false;
    this.bomItems.set([]);
    this.loadedWorkPackages.set([]);
    this.loadedSpools.set([]);
    this.loadedAssemblies.set([]);
    this.bomLoading.set(false);
    this.bomError.set(null);
    this.selectedItems.set([]);
    this.selectedItem.set(null);
    this.itemCount.set(0);
    this.bomUsesWorkerQuery.set(false);
  }

  // Computed signal for grid state (reactive binding for template)
  gridStateFromService = computed(() => this.bomStateService.gridState());

  /**
   * Whether Revit/schedule IDs in the BOM can be mapped to viewer entity indices for 3D select/highlight.
   * Uses connectivity index data (`elementIdMappingCount`); see UI strip above the grid.
   */
  readonly bomTo3dLinkStatus = computed(() => {
    if (this.isDetached()) {
      return { state: 'detached' as const };
    }
    const building = this.connectivityIndex.isIndexBuilding();
    const mappedCount = this.connectivityIndex.elementIdMappingCount();
    const hasModel = this.modelLoading.hasLoadedModel();
    if (building) {
      return { state: 'building' as const };
    }
    if (!hasModel) {
      return { state: 'no_model' as const };
    }
    if (mappedCount > 0) {
      return { state: 'ready' as const, mappedCount };
    }
    return { state: 'pending' as const };
  });

  /**
   * Only the link state string — avoids re-running auto-hide when `mappedCount` updates while still `ready`.
   */
  readonly bomTo3dLinkState = computed(() => this.bomTo3dLinkStatus().state);

  /** Auto-hide the green "ready" strip after indexing completes (only `state` retriggers — not mappedCount ticks). */
  private readonly _bomReadyStripAutoHide = effect((onCleanup) => {
    const state = this.bomTo3dLinkState();
    if (this.bomReadyStripHideTimer) {
      clearTimeout(this.bomReadyStripHideTimer);
      this.bomReadyStripHideTimer = null;
    }
    if (state === 'ready') {
      this.bomReadyStripHidden.set(false);
      this.bomReadyStripHideTimer = setTimeout(() => {
        this.bomReadyStripHidden.set(true);
        this.bomReadyStripHideTimer = null;
      }, BOM_READY_STRIP_AUTO_HIDE_MS);
      onCleanup(() => {
        if (this.bomReadyStripHideTimer) {
          clearTimeout(this.bomReadyStripHideTimer);
          this.bomReadyStripHideTimer = null;
        }
      });
    } else {
      if (this.bomReadyStripHideTimer) {
        clearTimeout(this.bomReadyStripHideTimer);
        this.bomReadyStripHideTimer = null;
      }
      this.bomReadyStripHidden.set(false);
    }
  });

  /** Keep tooltip text in TS to avoid huge template expressions (helps IDE/language service). */
  bomLinkTooltip(link: { state: 'building' | 'ready' | 'pending' | 'no_model' | 'detached' }): string {
    switch (link.state) {
      case 'ready':
        return 'Toggle "Link to 3D" to filter BOM to model items and enable bidirectional selection sync.';
      case 'building':
        return 'Scanning the loaded model for properties. Wait for indexing to finish before enabling Link to 3D.';
      case 'no_model':
        return 'Load a 3D model first so the BOM can be linked to 3D elements.';
      case 'detached':
        return 'Selections in this BOM are forwarded to the 3D viewer in the main window.';
      default:
        return 'Index finished but no element ID mappings yet. Link to 3D may not work until mappings are available.';
    }
  }

  bomLinkIconName(link: { state: 'building' | 'ready' | 'pending' | 'no_model' | 'detached' }): string {
    if (link.state === 'ready' || link.state === 'detached') return 'check_circle';
    if (link.state === 'building') return 'hourglass_empty';
    return 'link_off';
  }

  ngOnInit(): void {
    // Listen for messages from parent window (if detached) or child window (if parent)
    window.addEventListener('message', this.messageHandlerBound);

    // Check if this is running in a detached window
    if (window.opener) {
      this.isDetached.set(true);
      // Notify parent that we're ready
      window.opener.postMessage({ type: 'VIEWER_READY' }, '*');

      // Try to load enriched BOM data from localStorage handoff (written by main window before detach)
      const handoffLoaded = this.loadBomFromHandoff();

      // Request current state from other windows via BomStateService
      setTimeout(() => {
        this.bomStateService.requestState();
      }, 500);

      // Fall back to loading raw data if handoff wasn't available
      if (!handoffLoaded) {
        this.loadBOM();
      }
    } else {
      // Docked BOM in the main viewer: avoid duplicate viewer↔BOM forwarding when the detached bridge is active
      this.bomViewerBridge.deactivate();
      // Do NOT call loadBOM() here. The effect gated on hasLoadedModel() + fabricationBomAllowed()
      // handles the initial load, ensuring BOM data is set only after the model is ready.
    }
  }

  ngAfterViewInit(): void {
    // Check viewer integration status
    const viewerInstance = this.viewerIntegration.getViewerInstance();

    // If no viewer instance, try to find and connect it manually
    if (!viewerInstance) {
      this.attemptManualViewerConnection();
    }
  }

  /**
   * Attempt to manually find and connect the 3D viewer
   * This is a fallback if the viewer wasn't connected during initialization
   */
  private attemptManualViewerConnection(): void {
    // Try to find the web3d-viewer element
    const tcFabViewer = document.querySelector('tc-fab-viewer-3d') as ViewerHostElement | null;
    if (!tcFabViewer) {
      return;
    }

    const web3dViewer = tcFabViewer.querySelector('web3d-viewer') as ViewerApiElement | null;
    if (!web3dViewer) {
      return;
    }

    // Check if it has the viewer API
    if (typeof web3dViewer.getModels === 'function') {
      this.viewerIntegration.setViewerInstance(web3dViewer, 'manual-connection');
    }
  }

  /**
   * Get the tc-fab-viewer-3d element for direct API access
   */
  private getTcFabViewer(): ViewerHostElement | null {
    return document.querySelector('tc-fab-viewer-3d') as ViewerHostElement | null;
  }

  ngOnDestroy(): void {
    window.removeEventListener('message', this.messageHandlerBound);

    // DON'T close the detached window when the component is destroyed
    // The detached window should remain open even if the side panel is closed
    // Only close it if the user explicitly closes the main window or the detached window itself
    // if (this.detachedWindow && !this.detachedWindow.closed) {
    //   this.detachedWindow.close();
    // }
  }

  /**
   * Reads enriched BOM data written to localStorage by the main window during detach.
   * Returns true if data was successfully loaded.
   */
  private loadBomFromHandoff(): boolean {
    try {
      const raw = localStorage.getItem(BOM_DATA_HANDOFF_KEY);
      if (!raw) return false;
      localStorage.removeItem(BOM_DATA_HANDOFF_KEY);

      const data = JSON.parse(raw);
      if (!data?.items?.length) return false;

      this.bomItems.set(data.items);
      this.itemCount.set(data.items.length);
      this.bomGridMountable.set(true);
      if (data.workPackages) this.loadedWorkPackages.set(data.workPackages);
      if (data.assemblies) this.loadedAssemblies.set(data.assemblies);
      if (data.spools) this.loadedSpools.set(data.spools);
      this.bomLoading.set(false);
      this.bomError.set(null);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Loads BOM rows: full Westminster schedule asset (~4k items) when
   * `westminster-pipe-demo-2024` is in `ViewerModelLoadingService`, otherwise the 40-row mock.
   * When the Westminster payload is already in `BomDataService` memory cache (e.g. background prefetch), applies it without a loading spinner.
   */
  loadBOM(_itemCount?: number): void {
    if (!this.fabricationBomAllowed()) {
      this.clearBomDisplayState();
      return;
    }
    if (this.bomLoadInFlight) {
      return;
    }
    this.bomLoadInFlight = true;

    const scheduleOverride = this.scheduleModelsForBom();
    const models =
      scheduleOverride && scheduleOverride.length > 0 ? scheduleOverride : this.modelLoading.getLoadedModels();
    const cached = this.bomData.getCachedWestminsterPayload();
    const detachedWantsFullBom = this.isDetached();
    // Always show the loading shell first. Cache hits (e.g. prefetch) used to skip this and jump
    // straight to a 4k-row grid, which hid the placeholder and maximized main-thread freezes.
    // Detached window has its own BomDataService cache: allow fast path when Westminster is already warm in this window.
    if (cached && (models.length > 0 || detachedWantsFullBom)) {
      this.bomError.set(null);
      this.bomLoading.set(true);
      const startTime = performance.now();
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          this.applyBomPayload(cached, startTime);
        });
      });
      return;
    }

    this.bomLoading.set(true);
    this.bomError.set(null);

    const startTime = performance.now();

    this.bomData
      .loadBomPayload(models, { preferFullWestminsterAsset: detachedWantsFullBom })
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (payload) => {
          try {
            requestAnimationFrame(() => {
              this.applyBomPayload(payload, startTime);
            });
          } catch {
            this.bomError.set('Failed to load BOM data');
            this.bomLoading.set(false);
            this.bomLoadInFlight = false;
            this.toastService.warning('BOM load failed. Please retry.');
          }
        },
        error: () => {
          this.bomError.set('Failed to load BOM data');
          this.bomLoading.set(false);
          this.bomLoadInFlight = false;
          this.toastService.warning('BOM load failed. Please retry.');
        },
      });
  }

  /** Clears cached Westminster BOM and reloads from `/assets` (full network + parse). */
  refreshBOM(): void {
    this.bomData.clearWestminsterCache();
    this.bomLoadInFlight = false;
    this.loadBOM();
  }

  private applyBomPayload(payload: BomDataPayload, startTime: number): void {
    bomPerfMark('panel-apply-start');
    const workerBacked = payload.workerBacked === true;

    const { items: allItems, workPackages, assemblies, spools } = payload;
    const filterAssemblyId = this.filterAssemblyId();
    const filterWorkPackageId = this.filterWorkPackageId();

    this.loadedWorkPackages.set(workPackages);
    this.loadedAssemblies.set(assemblies);
    this.loadedSpools.set(spools);

    if (workerBacked) {
      const defaultFilter = {
        searchTerm: '',
        filterCategory: 'all' as const,
        filterWorkPackage: 'all',
        filterSpool: 'all',
        filterStatus: 'all' as const,
        panelFilterAssemblyId: filterAssemblyId,
        panelFilterWorkPackageId: filterWorkPackageId,
      };
      void this.bomQueryWorker.queryAllFiltered(defaultFilter).then((result) => {
        if (isDevMode()) {
          // eslint-disable-next-line no-console -- perf diagnostics (dev only)
          console.time('[BOM] set signals + mount grid');
        }
        this.bomItems.set(result.data);
        this.bomUsesWorkerQuery.set(false);
        this.itemCount.set(result.totalCount);
        if (result.data.length > 0) {
          this.bomGridMountable.set(true);
        }

        const elapsed = Math.round(performance.now() - startTime);
        this.dataLoadTime.set(elapsed);
        if (isDevMode()) {
          // eslint-disable-next-line no-console -- perf diagnostics (dev only)
          console.debug(`[BOM] worker transferred ${result.totalCount} rows: ${elapsed}ms`);
        }

        this.restoreSelectionAfterLoad(result.data);

        requestAnimationFrame(() => {
          this.bomLoading.set(false);
          this.bomLoadInFlight = false;
          if (isDevMode()) {
            // eslint-disable-next-line no-console -- perf diagnostics (dev only)
            console.timeEnd('[BOM] set signals + mount grid');
          }
          bomPerfMark('panel-apply-end');
          bomPerfMeasure('panel.applyBomPayload', 'panel-apply-start', 'panel-apply-end');
        });

        if (this.detachedWindow && !this.detachedWindow.closed) {
          this.sendBomDataToDetached(result.data, workPackages, assemblies, spools, false);
        }
      });
      return;
    }

    this.bomUsesWorkerQuery.set(false);
    let items = allItems;
    if (filterAssemblyId) {
      items = allItems.filter((i) => i.assemblyId === filterAssemblyId);
    } else if (filterWorkPackageId) {
      items = allItems.filter((i) => i.workPackageId === filterWorkPackageId);
    }

    this.bomItems.set(items);
    this.itemCount.set(items.length);
    if (items.length > 0) {
      this.bomGridMountable.set(true);
    }

    const elapsed = Math.round(performance.now() - startTime);
    this.dataLoadTime.set(elapsed);
    if (isDevMode()) {
      // eslint-disable-next-line no-console -- perf diagnostics (dev only)
      console.debug(`[BOM] panel received payload (${items.length} rows): ${elapsed}ms`);
    }

    this.restoreSelectionAfterLoad(items);

    requestAnimationFrame(() => {
      this.bomLoading.set(false);
      this.bomLoadInFlight = false;
      bomPerfMark('panel-apply-end');
      bomPerfMeasure('panel.applyBomPayload', 'panel-apply-start', 'panel-apply-end');
    });

    if (this.detachedWindow && !this.detachedWindow.closed) {
      this.sendBomDataToDetached(items, workPackages, assemblies, spools, false);
    }
  }

  private restoreSelectionAfterLoad(items: BOMItem[]): void {
    setTimeout(() => {
      const selectedIds = this.bomStateService.selectedItemIds();
      if (selectedIds.length > 0 && items.length > 0) {
        const idSet = new Set(selectedIds);
        const matchingItems = items.filter((item) => idSet.has(item.id));
        if (matchingItems.length > 0) {
          this.selectedItems.set(matchingItems);
        }
      }
    }, 100);
  }

  private sendBomDataToDetached(
    items: BOMItem[],
    workPackages: WorkPackage[],
    assemblies: BOMAssembly[],
    spools: Spool[],
    _workerBacked: boolean,
  ): void {
    this.sendMessage('BOM_DATA', { items, workPackages, assemblies, spools });
  }

  // Handle item selection from grid
  onItemSelected(item: BOMItem): void {
    this.selectedItem.set(item);
    this.itemSelected.emit(item);

    if (this.autoSelectEnabled()) {
      this.isUpdatingFromBom = true;
      if (this.isDetached()) {
        const ids = item.revitElementIds || [];
        if (ids.length > 0) {
          this.bomStateService.requestViewerSelect(ids);
        }
      } else {
        void this.selectInViewer([item]);
      }
      setTimeout(() => {
        this.isUpdatingFromBom = false;
      }, 100);
    }

    // Send message to detached window or parent
    this.sendMessage('BOM_SELECT', {
      itemIds: [item.id],
      elementIds: item.revitElementIds || [],
    });
  }

  // Handle multiple items selection
  onItemsSelected(items: BOMItem[]): void {
    this.selectedItems.set(items);

    // Sync selection to BomStateService for cross-window communication
    const itemIds = items.map((item) => item.id);
    this.bomStateService.updateSelection(itemIds);

    if (this.autoSelectEnabled()) {
      this.isUpdatingFromBom = true;

      if (items.length === 0) {
        if (this.isDetached()) {
          this.bomStateService.requestViewerSelect([]);
        } else {
          this.assemblyFacade.setSelectedElements([]);
          this.viewerIntegration.clearViewerSelection();
        }
      } else if (this.isDetached()) {
        const ids = getElementIdsFromBomItems(items);
        if (ids.length > 0) {
          this.bomStateService.requestViewerSelect(ids);
        }
      } else {
        void this.selectInViewer(items);
      }

      setTimeout(() => {
        this.isUpdatingFromBom = false;
      }, 100);
    }
  }

  /**
   * Select elements in the 3D viewer based on BOM items
   * Uses real element IDs if available, otherwise tries to get random elements from the viewer
   */
  private async selectInViewer(items: BOMItem[]): Promise<void> {
    // First, try to use real element IDs from the BOM items
    let elementIds: string[] = [];
    items.forEach((item) => {
      if (item.revitElementIds) {
        elementIds.push(...item.revitElementIds);
      }
    });

    if (elementIds.length > 0) {
      const viewerIds = this.connectivityIndex.toViewerElementIds(elementIds);
      const idsForViewer = viewerIds.length > 0 ? viewerIds : elementIds;

      this.assemblyFacade.setSelectedElements(idsForViewer);
      this.viewerIntegration.isProgrammaticSelection.set(true);
      try {
        let success = await this.viewerIntegration.selectElementsInViewer(idsForViewer);

        if (!success) {
          success = await this.viewerIntegration.simulateViewerSelection(idsForViewer);
        }

        if (!success) {
          this.highlightElementsIn3D(idsForViewer);
        }

        await new Promise((resolve) => setTimeout(resolve, 150));
      } finally {
        this.viewerIntegration.isProgrammaticSelection.set(false);
      }

      this.itemsHighlighted.emit(idsForViewer);
      return;
    }

    // FAKE MODE: Try to get available elements from the viewer and select some
    const availableIds = await this.viewerIntegration.getAvailableElementIds();

    if (availableIds.length > 0) {
      // Select a proportional number of random elements
      const numToSelect = Math.min(items.length * 2, availableIds.length, 10);

      // Use a hash of BOM item IDs for consistent "random" selection
      const hash = items
        .map((i) => i.id)
        .join('')
        .split('')
        .reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const startIndex = hash % availableIds.length;

      const selectedIds: string[] = [];
      for (let i = 0; i < numToSelect; i++) {
        const idx = (startIndex + i) % availableIds.length;
        selectedIds.push(availableIds[idx]);
      }

      // Update facade
      this.assemblyFacade.setSelectedElements(selectedIds);

      // Try multiple selection approaches
      let success = await this.viewerIntegration.selectElementsInViewer(selectedIds);

      if (!success) {
        success = await this.viewerIntegration.simulateViewerSelection(selectedIds);
      }

      if (!success) {
        this.highlightElementsIn3D(selectedIds);
      }

      this.itemsHighlighted.emit(selectedIds);
    } else {
      // Fallback: generate fake IDs (viewer badge will update but no visual selection)
      const fakeIds = items.map((item) => `fake-element-${item.id}`);
      this.assemblyFacade.setSelectedElements(fakeIds);
    }
  }

  // Toggle auto-select
  onAutoSelectToggled(enabled: boolean): void {
    this.autoSelectEnabled.set(enabled);
  }

  // Handle grid state changes from BomGridComponent
  onGridStateChanged(state: BOMGridFilterState): void {
    // Sync to BomStateService for cross-window communication
    this.bomStateService.updateGridState(state);
  }

  onExportRequested(format: 'csv' | 'excel'): void {
    const items = this.bomItems();
    const csv = buildBomCsv(items);
    const extension = format === 'excel' ? 'xlsx' : 'csv';
    downloadTextFile(csv, 'text/csv', `bom-export-${new Date().toISOString().split('T')[0]}.${extension}`);
  }

  // Handle create assembly request
  onCreateAssemblyRequested(items: BOMItem[]): void {
    // TODO: Implement assembly creation dialog
    this.toastService.info(`Create assembly from ${items.length} selected items - functionality coming soon!`);
  }

  // Handle create work package request
  onCreateWorkPackageRequested(items: BOMItem[]): void {
    // TODO: Implement work package creation dialog
    this.toastService.info(`Create work package from ${items.length} selected items - functionality coming soon!`);
  }

  // Highlight elements in the 3D viewer
  private highlightElementsIn3D(elementIds: string[]): void {
    const resolved = this.connectivityIndex.toViewerElementIds(elementIds);
    const ids = resolved.length > 0 ? resolved : elementIds;
    if (tryInvokeViewerSelectionHost(this.getTcFabViewer(), ids)) return;
    this.viewerIntegration.highlightElements(ids, '#0063a3');
  }

  // Isolate elements in 3D viewer
  isolateSelectedInViewer(): void {
    const elementIds = getElementIdsFromBomItems(this.selectedItems());
    if (elementIds.length > 0) this.viewerIntegration.isolateElements(elementIds);
  }

  // Show all elements in viewer
  showAllInViewer(): void {
    this.viewerIntegration.showAllElements();
  }

  // Zoom to selected in viewer
  zoomToSelectedInViewer(): void {
    const elementIds = getElementIdsFromBomItems(this.selectedItems());
    if (elementIds.length > 0) this.viewerIntegration.zoomToElements(elementIds);
  }

  // Handle detach button click
  onDetachClick(event: CustomEvent): void {
    // Prevent any default behavior
    if (event && event.detail && event.detail.originalEvent) {
      event.detail.originalEvent.preventDefault();
      event.detail.originalEvent.stopPropagation();
    }
    event.stopPropagation();
    event.preventDefault();

    // Call detach panel immediately (must be synchronous for popup blockers)
    this.detachPanel();
  }

  // Detach BOM panel to a new window
  detachPanel(): void {
    if (this.isDetached()) return;

    // Persist enriched BOM data for the detached window BEFORE emitting panelDetached
    // (which destroys this component). The detached window reads this on init.
    try {
      const handoff = JSON.stringify({
        items: this.enrichedBomItems(),
        workPackages: this.workPackages(),
        assemblies: this.assemblies(),
        spools: this.spools(),
        timestamp: Date.now(),
      });
      localStorage.setItem(BOM_DATA_HANDOFF_KEY, handoff);
    } catch { /* quota exceeded — detached window falls back to its own load */ }

    // Emit panelDetached event BEFORE opening the window so the side panel closes immediately
    this.panelDetached.emit();
    const { detachedUrl, features } = buildDetachedWindowConfig(window.location.origin, window.screen, {
      fabricationBom: this.fabricationBomAllowed(),
    });

    // Open window synchronously (must be called directly from user interaction)
    this.seedDetachedWindowSessionToken();
    this.detachedWindow = window.open(detachedUrl, 'BOM_Panel', features);

    if (!this.detachedWindow || this.detachedWindow.closed || typeof this.detachedWindow.closed === 'undefined') {
      // Popup was blocked - show error
      this.toastService.error('Failed to open detached window. Please allow popups for this site.');
      return;
    }

    // Focus the new window
    this.detachedWindow.focus();

    // Broadcast full state to the new window via BomStateService
    // The detached window will receive this via BroadcastChannel
    setTimeout(() => {
      this.bomStateService.broadcastFullState();
    }, 500); // Small delay to ensure BroadcastChannel is ready in new window

    // Set up a listener for when the window closes
    const checkClosed = setInterval(() => {
      if (this.detachedWindow?.closed) {
        this.detachedWindow = null;
        this.isDetached.set(false);
        clearInterval(checkClosed);
      }
    }, 1000);
  }

  // Attach BOM panel back to main viewer
  attachPanel(): void {
    if (window.opener) {
      window.opener.postMessage({ type: 'ATTACH_REQUEST' }, '*');
      window.close();
    }
  }

  // Close panel (for side panel mode)
  closePanel(): void {
    this.closeRequested.emit();
  }

  // Handle messages from other windows
  private handleMessage(event: MessageEvent<WindowMessage>): void {
    if (!event.data || !event.data.type) return;

    const { type, payload } = event.data;

    switch (type) {
      case 'BOM_DATA':
        if (payload.items?.length) {
          this.bomItems.set(payload.items);
          this.itemCount.set(payload.items.length);
          this.bomGridMountable.set(true);
        }
        if (payload.workPackages) this.loadedWorkPackages.set(payload.workPackages);
        if (payload.assemblies) this.loadedAssemblies.set(payload.assemblies);
        if (payload.spools) this.loadedSpools.set(payload.spools);
        this.bomLoading.set(false);
        this.bomError.set(null);
        break;

      case 'BOM_SELECT': {
        const ids =
          payload.itemIds?.length ? payload.itemIds : payload.itemId ? [payload.itemId] : [];
        if (ids.length > 0) {
          const idSet = new Set(ids);
          const items = this.bomItems().filter((i) => idSet.has(i.id));
          if (items.length > 0) {
            this.selectedItems.set(items);
          }
        }
        break;
      }

      case 'VIEWER_SELECTION':
        // Handle viewer selection update from main window (for detached window)
        if (this.isDetached() && payload.elementIds) {
          this.onViewerSelectionChanged(payload.elementIds);
        }
        break;

      case 'BOM_ITEM_CLICKED':
        // Handle BOM item click from detached window (for main window)
        if (!this.isDetached() && payload.elementIds) {
          this.highlightElementsIn3D(payload.elementIds);
        }
        break;

      case 'BOM_HIGHLIGHT':
        // Handle highlight request from viewer
        break;

      case 'VIEWER_READY':
        if (this.detachedWindow) {
          this.sendBomDataToDetached(
            this.enrichedBomItems(),
            this.workPackages(),
            this.assemblies(),
            this.spools(),
            false,
          );
        }
        break;

      case 'DETACH_REQUEST':
        this.detachPanel();
        break;

      case 'ATTACH_REQUEST':
        if (this.detachedWindow) {
          this.detachedWindow.close();
          this.detachedWindow = null;
        }
        break;
    }
  }

  // Send message to detached window or parent
  private sendMessage(type: MessageType, payload?: WindowMessagePayload): void {
    const message: WindowMessage = { type, payload };

    if (this.detachedWindow && !this.detachedWindow.closed) {
      this.detachedWindow.postMessage(message, '*');
    } else if (window.opener) {
      window.opener.postMessage(message, '*');
    }
  }

  reloadWithCount(count: number): void {
    this.loadBOM(count);
  }

  // ============================================================================
  // Viewer Bidirectional Sync
  // ============================================================================

  // Handle selection changes from the viewer
  private onViewerSelectionChanged(elementIds: string[]): void {
    if (this.isUpdatingFromBom) {
      return;
    }

    if (elementIds.length === 0) {
      this.selectedItems.set([]);
      this.bomStateService.updateSelection([]);

      if (this.detachedWindow && !this.detachedWindow.closed) {
        this.sendMessage('VIEWER_SELECTION', { elementIds: [] });
      }
      return;
    }

    const isFakeBomSelection = elementIds.some((id) => id.startsWith('fake-element-'));
    if (isFakeBomSelection) {
      return;
    }

    // Viewer element IDs are "modelId-entityId" (e.g. "abc-123").
    // BOM items use Revit Unique IDs (e.g. "docGuid-hexSuffix").
    // Resolve via the connectivity index so the two worlds can match.
    const revitIdSet = new Set<string>();
    for (const viewerEid of elementIds) {
      revitIdSet.add(viewerEid);
      const dash = viewerEid.lastIndexOf('-');
      if (dash < 0) continue;
      const entityId = parseInt(viewerEid.slice(dash + 1), 10);
      if (isNaN(entityId)) continue;
      const uniqueId = this.connectivityIndex.entityIdToUniqueId.get(entityId);
      if (uniqueId) {
        revitIdSet.add(uniqueId);
        const sDash = uniqueId.lastIndexOf('-');
        if (sDash >= 0) revitIdSet.add(uniqueId.slice(sDash + 1));
      }
    }

    const items = this.bomItems();

    let matchingItems = items.filter((item) => {
      if (!item.revitElementIds || item.revitElementIds.length === 0) return false;
      return item.revitElementIds.some((rid) => {
        if (revitIdSet.has(rid)) return true;
        const dash = rid.lastIndexOf('-');
        return dash >= 0 && revitIdSet.has(rid.slice(dash + 1));
      });
    });

    // Fallback: select proportional random BOM items for demo models without real ID mapping
    if (matchingItems.length === 0 && items.length > 0) {
      const numToSelect = Math.min(Math.max(1, Math.ceil(elementIds.length / 2)), 5, items.length);
      const hash = elementIds
        .join('')
        .split('')
        .reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const startIndex = hash % items.length;

      matchingItems = [];
      for (let i = 0; i < numToSelect; i++) {
        const idx = (startIndex + i) % items.length;
        matchingItems.push(items[idx]);
      }
    }

    if (matchingItems.length > 0) {
      this.applyViewerToBomSelection(matchingItems, elementIds);
    }
  }

  private applyViewerToBomSelection(matchingItems: BOMItem[], elementIds: string[]): void {
    this.selectedItems.set(matchingItems);
    const itemIds = matchingItems.map((i) => i.id);
    this.bomStateService.updateSelection(itemIds);

    if (this.detachedWindow && !this.detachedWindow.closed) {
      this.sendMessage('VIEWER_SELECTION', {
        elementIds,
        itemIds,
      });
    }
  }

  /**
   * Handle BOM item click - highlight in viewer and sync to other windows
   */
  onItemClick(item: BOMItem): void {
    this.selectedItem.set(item);
    this.itemSelected.emit(item);

    // Highlight in 3D viewer if we have element IDs
    const elementIds = item.revitElementIds || [];
    if (elementIds.length > 0) {
      // If we're the main window, highlight in viewer
      if (!this.isDetached()) {
        this.highlightElementsIn3D(elementIds);
      }
      // If we're the detached window, send message to main window to highlight
      else if (window.opener) {
        window.opener.postMessage(
          {
            type: 'BOM_ITEM_CLICKED',
            payload: { elementIds, itemId: item.id },
          },
          '*'
        );
        this.bomStateService.requestViewerSelect(elementIds);
      }

      // Sync to detached window if we're the main window
      if (this.detachedWindow && !this.detachedWindow.closed) {
        this.sendMessage('BOM_SELECT', {
          itemIds: [item.id],
          elementIds,
        });
      }
    }
  }

  // ============================================================================
  // Store ↔ BOM type conversions
  // ============================================================================

  private fabItemToWorkPackage(fab: IFabItem): WorkPackage {
    const allItemIds = this.collectItemIds(fab);
    return {
      id: fab.id,
      name: fab.name,
      itemIds: allItemIds,
      priority: 'medium',
      status: (fab.fabDataWorkPackage?.status as WorkPackage['status']) || 'draft',
      totalWeight: 0,
      totalCost: 0,
      itemCount: allItemIds.length,
    };
  }

  private fabItemToSpool(fab: IFabItem): Spool {
    const allItemIds = this.collectItemIds(fab);
    return {
      id: fab.id,
      name: fab.name,
      spoolNumber: fab.name,
      itemIds: allItemIds,
      workPackageId: fab.workPackageId,
      status: 'pending',
      totalWeight: 0,
      itemCount: allItemIds.length,
    };
  }

  private fabItemToAssembly(fab: IFabItem): BOMAssembly {
    const allItemIds = this.collectItemIds(fab);
    return {
      id: fab.id,
      name: fab.name,
      itemIds: allItemIds,
      totalWeight: 0,
      totalCost: 0,
      itemCount: allItemIds.length,
      status: 'validated',
    };
  }

  private collectItemIds(fab: IFabItem): string[] {
    const ids: string[] = [];
    if (fab.itemIds) ids.push(...fab.itemIds);
    if (fab.children) {
      for (const child of fab.children) {
        ids.push(...this.collectItemIds(child));
      }
    }
    return ids;
  }

  /**
   * Build a map from Revit Unique ID → IFabItem for fast BOM enrichment.
   * Panel items store viewer element IDs ("modelId-entityId"); this resolves
   * them to Revit Unique IDs via the connectivity index so they can be matched
   * against BOM item `revitElementIds`.
   */
  private buildElementToFabItemMap(
    fabItems: IFabItem[],
    entityToUniqueId: ReadonlyMap<number, string>,
  ): Map<string, IFabItem> {
    const result = new Map<string, IFabItem>();
    for (const fab of fabItems) {
      const allIds = this.collectItemIds(fab);
      for (const eid of allIds) {
        const dash = eid.lastIndexOf('-');
        if (dash < 0) continue;
        const entityId = parseInt(eid.slice(dash + 1), 10);
        if (isNaN(entityId)) continue;
        const uniqueId = entityToUniqueId.get(entityId);
        if (uniqueId) {
          result.set(uniqueId, fab);
          const sDash = uniqueId.lastIndexOf('-');
          if (sDash >= 0) result.set(uniqueId.slice(sDash + 1), fab);
        }
      }
    }
    return result;
  }

  private seedDetachedWindowSessionToken(): void {
    try {
      const token = sessionStorage.getItem(FABUI_DESIGN_SESSION_TOKEN_KEY);
      if (!token) return;

      const handoffPayload = JSON.stringify({
        token,
        createdAt: Date.now(),
      });

      localStorage.setItem(FABUI_DESIGN_SESSION_TOKEN_HANDOFF_KEY, handoffPayload);

      window.setTimeout(() => {
        const current = localStorage.getItem(FABUI_DESIGN_SESSION_TOKEN_HANDOFF_KEY);
        if (!current) return;

        try {
          const parsed = JSON.parse(current) as { token?: string; createdAt?: number };
          if (parsed?.token === token) {
            localStorage.removeItem(FABUI_DESIGN_SESSION_TOKEN_HANDOFF_KEY);
          }
        } catch {
          localStorage.removeItem(FABUI_DESIGN_SESSION_TOKEN_HANDOFF_KEY);
        }
      }, SESSION_TOKEN_HANDOFF_TTL_MS);
    } catch (error) {
      console.warn('Failed to seed detached window auth token:', error);
    }
  }
}
