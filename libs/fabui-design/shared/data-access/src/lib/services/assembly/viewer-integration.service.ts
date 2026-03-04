/**
 * Viewer Integration Service
 *
 * Handles the integration between the Web3D viewer and assembly management.
 * This service bridges viewer events (selection, highlighting) with the assembly facade.
 */

import { Injectable, inject, signal } from '@angular/core';
import { AssemblyFacade } from '../../+state/assembly/assembly.facade';
import { DomainType, IFabItem, AssemblyStatusType, STATUS_COLORS, getStatusColor, getNextWorkPackageColor } from '../../models/assembly.model';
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
 * Lightweight interface for sending colorization commands to the 3D viewer
 * when it runs in an iframe (federated mode). The iframe component implements this.
 */
export interface ViewerColorBridge {
  colorizeElements(entries: { modelId: string; entityIds: number[]; color?: string; opacity?: number }[]): void;
  resetElementColors(entries: { modelId: string; entityIds: number[] }[]): void;
  resetAllColors(): void;
  selectElements(modelId: string, entityIds: number[]): void;
  clearSelection(): void;
  fitToSelection?(): void;
}

@Injectable({ providedIn: 'root' })
export class ViewerIntegrationService {
  private assemblyFacade = inject(AssemblyFacade);
  private stateMachine = inject(ViewerStateMachineService);

  // Current viewer instance reference (direct/tarball mode)
  private viewerInstance = signal<any>(null);

  // Iframe color bridge (federated mode)
  private iframeBridge: ViewerColorBridge | null = null;

  /** Element IDs hidden by the silent filter (focus modes). Tracked for cleanup. */
  private silentFilterHiddenIds = new Set<string>();

  /**
   * True while a programmatic selection (e.g. assembly highlight) is in progress.
   * External consumers (viewer-3d.component) should ignore iframe selection events
   * while this flag is set to avoid a re-entrancy loop where the selection event
   * triggers another selection call.
   */
  readonly isProgrammaticSelection = signal(false);

  // Current model ID
  private currentModelId = signal<string>('');

  // Element ID mappings (viewer ID <-> external ID)
  private elementMappings = new Map<string, ViewerElementInfo>();

  // Model IDs whose entities should be excluded from selection events
  private nonSelectableModelIds = new Set<string>();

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

  /**
   * Set an iframe bridge for colorization commands in federated mode.
   * Called by the viewer component when using the iframe viewer.
   */
  setIframeBridge(bridge: ViewerColorBridge | null): void {
    this.iframeBridge = bridge;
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

    } catch (error) {
    }
  }

  /**
   * Handle 'selection' event from viewer (new format)
   * The event detail only has {count, origin}, so we need to query the viewer for actual IDs
   */
  private handleSelectionEvent(viewer: any, event: any): void {
    try {
      const allSelectedIds: string[] = [];

      // Log exploration: find where selectedModels is located
      
      // Check various possible locations for selection data
      const possiblePaths = [
        { path: 'viewer.selection.selectedModels', value: viewer.selection?.selectedModels },
        { path: 'viewer.selectedModels', value: viewer.selectedModels },
        { path: 'viewer._selection', value: viewer._selection },
        { path: 'viewer.state?.selection', value: viewer.state?.selection },
        { path: 'event.detail.selectedModels', value: event?.detail?.selectedModels },
      ];
      
      for (const { path, value } of possiblePaths) {
        if (value !== undefined) {
        }
      }

      // Method 1: Check if viewer.selection itself is a Map or has selectedModels
      const selectionObj = viewer.selection;
      if (selectionObj) {
        // Check for selectedModels Map
        if (selectionObj.selectedModels instanceof Map && selectionObj.selectedModels.size > 0) {
          selectionObj.selectedModels.forEach((entityIds: number[], modelId: string) => {
            if (this.nonSelectableModelIds.has(modelId)) return;
            if (Array.isArray(entityIds)) {
              for (const entityId of entityIds) {
                allSelectedIds.push(`${modelId}-${entityId}`);
              }
            }
          });
        }
        // Check if selection itself is a Map
        else if (selectionObj instanceof Map && selectionObj.size > 0) {
          selectionObj.forEach((entityIds: number[], modelId: string) => {
            if (this.nonSelectableModelIds.has(modelId)) return;
            if (Array.isArray(entityIds)) {
              for (const entityId of entityIds) {
                allSelectedIds.push(`${modelId}-${entityId}`);
              }
            }
          });
        }
        // Check for getSelectedModels method
        else if (typeof selectionObj.getSelectedModels === 'function') {
          const selectedModels = selectionObj.getSelectedModels();
          if (selectedModels instanceof Map) {
            selectedModels.forEach((entityIds: number[], modelId: string) => {
              if (this.nonSelectableModelIds.has(modelId)) return;
              if (Array.isArray(entityIds)) {
                for (const entityId of entityIds) {
                  allSelectedIds.push(`${modelId}-${entityId}`);
                }
              }
            });
          }
        }
        // Check for get() method on selection
        else if (typeof selectionObj.get === 'function') {
          // Try to iterate if it's iterable
          if (typeof selectionObj[Symbol.iterator] === 'function') {
            for (const [modelId, entityIds] of selectionObj) {
              if (this.nonSelectableModelIds.has(modelId)) continue;
              if (Array.isArray(entityIds)) {
                for (const entityId of entityIds) {
                  allSelectedIds.push(`${modelId}-${entityId}`);
                }
              }
            }
          }
        }
      }

      // Method 2: Iterate through models and check their selection state
      if (allSelectedIds.length === 0) {
        const models = viewer.getModels?.() || [];
        
        for (const model of models) {
          const modelId = model.modelId || model.id;
          if (!modelId || modelId === 'markup') continue;
          if (this.nonSelectableModelIds.has(modelId)) continue;

          // Try to get selection from model in various ways
          let entityIds: number[] = [];

          // Check if model has getSelection method
          if (typeof model.getSelection === 'function') {
            const selection = model.getSelection();
            if (Array.isArray(selection)) {
              entityIds = selection;
            }
          }

          // Check if model has selectedEntities property
          if (entityIds.length === 0 && model.selectedEntities) {
            entityIds = Array.isArray(model.selectedEntities) ? model.selectedEntities : [];
          }

          // Check if selection data is stored on viewer.selection[modelId]
          if (entityIds.length === 0 && selectionObj) {
            const modelSelection = selectionObj[modelId] || selectionObj.get?.(modelId);
            if (modelSelection) {
              entityIds = Array.isArray(modelSelection) ? modelSelection : [];
            }
          }

          // Add found entities to result
          for (const entityId of entityIds) {
            allSelectedIds.push(`${modelId}-${entityId}`);
          }
        }
      }

      // Method 3: Check viewer's internal _api or other internal properties
      if (allSelectedIds.length === 0) {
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
                  allSelectedIds.push(`${modelId}-${entityId}`);
                }
              }
            });
            break;
          }
        }
      }

      // Delegate filtering and expansion to the state machine
      const interceptedIds = this.stateMachine.interceptSelection(allSelectedIds);

      // Sync viewer when interception changed the set (e.g. expanded to full assembly)
      if (interceptedIds.length !== allSelectedIds.length ||
          !interceptedIds.every((id, i) => id === allSelectedIds[i])) {
        if (interceptedIds.length === 0) {
          this.clearViewerSelection();
        } else {
          this.selectElementsInViewer(interceptedIds);
        }
      }

      // Update facade with selected IDs
      this.assemblyFacade.setSelectedElements(interceptedIds);
    } catch (error) {
    }
  }

  // ============================================
  // SELECTION HANDLING
  // ============================================

  /**
   * Handle selection change from viewer
   */
  private handleSelectionChange(event: any): void {
    try {
      const selectedIds = event.detail?.selectedIds || event.selectedIds || [];

      // Delegate filtering and expansion to the state machine
      const interceptedIds = this.stateMachine.interceptSelection(selectedIds);

      // Sync viewer when interception changed the set
      if (interceptedIds.length !== selectedIds.length ||
          !interceptedIds.every((id: string, i: number) => id === selectedIds[i])) {
        if (interceptedIds.length === 0) {
          this.clearViewerSelection();
        } else {
          this.selectElementsInViewer(interceptedIds);
        }
      }

      // Update the assembly facade with selected element IDs
      this.assemblyFacade.setSelectedElements(interceptedIds);

    } catch (error) {
    }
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
    } catch (error) {
    }
  }

  /**
   * Manually update selected elements (for testing or external triggers)
   */
  updateSelection(elementIds: string[]): void {
    this.assemblyFacade.setSelectedElements(elementIds);
  }

  /**
   * Programmatically select elements in the 3D viewer.
   * Works in both direct (tarball) and federated (iframe) mode.
   *
   * Uses the web3d viewer.selection API which matches the pattern in
   * fab-viewer-host's selectInViewer(): selection.change(() => { clear; add })
   */
  /**
   * Clear all selections in the 3D viewer (both direct and iframe modes).
   */
  clearViewerSelection(): void {
    const viewer = this.viewerInstance();

    if (!viewer && this.iframeBridge) {
      this.iframeBridge.clearSelection();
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

    const modelGroups = this.groupElementsByModel(elementIds);
    if (modelGroups.size === 0) return false;

    const viewer = this.viewerInstance();

    // ----- Federated (iframe) mode: use postMessage bridge -----
    if (!viewer && this.iframeBridge) {
      this.iframeBridge.clearSelection();
      // Select the first model group (the iframe select clears + adds)
      // then for subsequent groups we'd need additive select.
      // Most assemblies are in a single model, so this covers the main case.
      for (const [modelId, entityIds] of modelGroups) {
        this.iframeBridge.selectElements(modelId, entityIds);
      }
      return true;
    }

    // ----- Direct (tarball) mode: use viewer.selection API -----
    if (!viewer) {
      console.warn('[ViewerIntegration] selectElementsInViewer: no viewer instance');
      return false;
    }

    try {
      const selection = viewer.selection;
      if (!selection) {
        console.warn('[ViewerIntegration] selectElementsInViewer: viewer.selection is null');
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

      console.warn('[ViewerIntegration] selectElementsInViewer: selection has no change/add methods');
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
    
    console.log(`[ViewerIntegration] Highlighting ${elementIds.length} connected elements`);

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
            console.log(`[ViewerIntegration] tcFabViewer.setObjectsColor called`);
          }
          return;
        }
        
        // Try colorize
        if (tcFabViewer.colorize) {
          for (const [modelId, entityIds] of modelGroups) {
            await tcFabViewer.colorize(modelId, entityIds, highlightColor);
            console.log(`[ViewerIntegration] tcFabViewer.colorize called`);
          }
          return;
        }
      }

      // Try viewer highlight methods
      if (viewer) {
        if (viewer.setObjectsColor) {
          await viewer.setObjectsColor(elementIds, highlightColor);
          console.log('[ViewerIntegration] viewer.setObjectsColor called');
          return;
        }
        
        if (viewer.highlight) {
          await viewer.highlight(elementIds, highlightColor);
          console.log('[ViewerIntegration] viewer.highlight called');
          return;
        }
        
        if (viewer.colorize) {
          await viewer.colorize(elementIds, highlightColor);
          console.log('[ViewerIntegration] viewer.colorize called');
          return;
        }
      }
      
      console.log('[ViewerIntegration] No highlight API found');
    } catch (e) {
      console.log('[ViewerIntegration] highlightConnectedElements error:', e);
    }
  }
  
  /**
   * Get information about the current viewer state for debugging
   */
  getViewerDebugInfo(): Record<string, any> {
    const viewer = this.viewerInstance();
    if (!viewer) {
      return { status: 'no viewer instance' };
    }
    
    const models = viewer.getModels?.() || [];
    const modelInfo = models.map((m: any) => ({
      id: m.modelId || m.id,
      entityCount: m.entityCount || m.objectCount || 'unknown',
      hasRoot: !!m.root
    }));
    
    const selectionInfo = viewer.selection ? {
      type: typeof viewer.selection,
      hasSelectedModels: viewer.selection?.selectedModels instanceof Map,
      selectedModelsSize: viewer.selection?.selectedModels?.size || 0,
      methods: Object.keys(viewer.selection || {}).filter(k => typeof viewer.selection[k] === 'function')
    } : 'no selection object';
    
    return {
      viewerType: viewer.constructor?.name || 'unknown',
      hasGetModels: typeof viewer.getModels === 'function',
      modelCount: models.length,
      models: modelInfo,
      selection: selectionInfo,
      viewerMethods: Object.keys(viewer).filter(k => typeof viewer[k] === 'function').slice(0, 30)
    };
  }

  /**
   * Get all available element IDs from the viewer (for fake selection)
   */
  async getAvailableElementIds(): Promise<string[]> {
    const viewer = this.viewerInstance();

    if (!viewer) {
      console.warn('[ViewerIntegration] getAvailableElementIds - No viewer instance');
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
            } catch (e) {
            }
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
            } catch (e) {
            }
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
    const results = await Promise.all(
      elementIds.map((id) => this.getElementInfo(id))
    );
    return results.filter((r): r is ViewerElementInfo => r !== null);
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
    console.log(`[ViewerIntegration] Finding connected elements for: ${selectedId}`);
    
    const viewer = this.viewerInstance();
    if (!viewer) {
      console.log('[ViewerIntegration] No viewer instance');
      return [selectedId];
    }
    
    // Parse the element ID to get model and entity IDs
    const parsed = this.parseElementId(selectedId);
    console.log('[ViewerIntegration] Parsed element ID:', parsed);
    
    // Debug: Log available viewer APIs
    this.debugViewerApis(viewer);
    
    // Try to get all entity IDs from the selection map first
    // The selection.selectedModels Map contains model -> Set<entityIds>
    const allEntityIdsFromSelection = this.getAllEntityIdsFromSelection(viewer, parsed?.modelId);
    if (allEntityIdsFromSelection.length > 0) {
      console.log(`[ViewerIntegration] Found ${allEntityIdsFromSelection.length} entity IDs from selection map`);
    }
    
    // Get element info for the selected element
    const elementInfo = await this.getElementInfo(selectedId);
    console.log(`[ViewerIntegration] Selected element:`, {
      id: elementInfo?.id,
      domain: elementInfo?.domain,
      type: elementInfo?.type,
      hasBoundingBox: !!elementInfo?.boundingBox,
      boundingBox: elementInfo?.boundingBox
    });
    
    // Get all available element IDs - try multiple methods
    let allElementIds = await this.getAvailableElementIds();
    
    // If standard method failed, try alternative enumeration
    if (allElementIds.length <= 1) {
      console.log('[ViewerIntegration] Standard enumeration found few results, trying alternative methods...');
      allElementIds = await this.enumerateModelEntities(viewer, parsed?.modelId);
    }
    
    // If still no luck and we have entity count from model, generate IDs
    if (allElementIds.length <= 1 && parsed?.modelId) {
      console.log('[ViewerIntegration] Trying to find model and enumerate by entity count...');
      const entityIds = await this.enumerateByEntityCount(viewer, parsed.modelId, parsed.entityId);
      if (entityIds.length > 0) {
        allElementIds = entityIds;
      }
    }
    
    if (allElementIds.length <= 1) {
      console.log('[ViewerIntegration] No element IDs available - try box selection fallback');
      // Try using viewer's box selection or spatial query if available
      if (elementInfo?.boundingBox) {
        const boxSelectResults = await this.findElementsByExpandedBoundingBox(viewer, elementInfo);
        if (boxSelectResults.length > 0) {
          console.log(`[ViewerIntegration] Found ${boxSelectResults.length} elements via box selection`);
          return boxSelectResults;
        }
      }
      
      // Last resort: try to find nearby entities by ID proximity
      if (parsed?.entityId) {
        console.log('[ViewerIntegration] Trying ID proximity search...');
        const nearbyIds = await this.findNearbyEntitiesByIdRange(viewer, parsed.modelId, parsed.entityId);
        if (nearbyIds.length > 1) {
          return nearbyIds;
        }
      }
      
      return [selectedId];
    }
    
    console.log(`[ViewerIntegration] Total elements in model: ${allElementIds.length}`);
    
    // Try IFC connectivity first (if available in properties)
    const connectedByIfc = await this.findConnectedByIfcData(selectedId, allElementIds, elementInfo || { id: selectedId, externalId: selectedId, modelId: parsed?.modelId || '' });
    if (connectedByIfc.length > 1) {
      console.log(`[ViewerIntegration] Found ${connectedByIfc.length} connected elements via IFC connectivity`);
      return connectedByIfc;
    }
    
    // Fall back to spatial proximity
    if (elementInfo) {
      console.log('[ViewerIntegration] No IFC connectivity found, using spatial proximity');
      const connectedBySpatial = await this.findConnectedBySpatialProximity(elementInfo, allElementIds);
      console.log(`[ViewerIntegration] Found ${connectedBySpatial.length} connected elements via spatial proximity`);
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
      console.log('[ViewerIntegration] Error getting IDs from selection:', e);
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
        return mId === modelId || 
               modelId.startsWith(mId) || 
               mId.startsWith(modelId.replace('.trb', ''));
      });
      
      if (!targetModel) {
        console.log(`[ViewerIntegration] Could not find model: ${modelId}`);
        console.log('[ViewerIntegration] Available models:', models.map((m: any) => m.modelId || m.id));
        return allIds;
      }
      
      const entityCount = targetModel.entityCount || targetModel.objectCount || targetModel.count;
      console.log(`[ViewerIntegration] Found target model with ${entityCount} entities`);
      
      if (entityCount && entityCount > 0) {
        // Generate IDs around the selected entity
        const startId = Math.max(1, selectedEntityId - 500);
        const endId = Math.min(entityCount, selectedEntityId + 500);
        
        for (let i = startId; i <= endId; i++) {
          allIds.push(`${modelId}-${i}`);
        }
        console.log(`[ViewerIntegration] Generated ${allIds.length} IDs around selected entity`);
      }
    } catch (e) {
      console.log('[ViewerIntegration] Error in enumerateByEntityCount:', e);
    }
    
    return allIds;
  }

  /**
   * Find nearby entities by checking IDs in a range around the selected entity
   * This uses spatial proximity on nearby entity IDs to find connected elements
   */
  private async findNearbyEntitiesByIdRange(
    viewer: any, 
    modelId: string, 
    selectedEntityId: number
  ): Promise<string[]> {
    const selectedElementId = `${modelId}-${selectedEntityId}`;
    const foundIds: string[] = [selectedElementId];
    
    console.log(`[ViewerIntegration] Starting spatial search around entity ${selectedEntityId}`);
    
    try {
      // First, get the bounding box of the selected element (with logging)
      const selectedBounds = await this.getElementBoundingBoxDirect(viewer, modelId, selectedEntityId, true);
      
      if (!selectedBounds) {
        console.log('[ViewerIntegration] Could not get bounding box for selected element');
        // Fallback: just return nearby IDs without spatial check
        return this.generateNearbyEntityIds(modelId, selectedEntityId, 100);
      }
      
      console.log('[ViewerIntegration] Selected element bounding box:', selectedBounds);
      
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
            
            // Log progress
            if (connected.size % 10 === 0) {
              console.log(`[ViewerIntegration] Found ${connected.size} connected elements so far...`);
            }
          }
          
          // Limit search to prevent long waits
          if (checked.size > 500) {
            console.log('[ViewerIntegration] Reached search limit');
            break;
          }
        }
        
        if (checked.size > 500) break;
      }
      
      const result = Array.from(connected);
      console.log(`[ViewerIntegration] Found ${result.length} spatially connected entities`);
      return result;
      
    } catch (e) {
      console.log('[ViewerIntegration] Error in spatial entity search:', e);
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
          if (logAttempts) console.log('[ViewerIntegration] getObjectBounds(fullId):', bounds);
          if (bounds?.min && bounds?.max) {
            return { min: bounds.min, max: bounds.max };
          }
        } catch (e) { 
          if (logAttempts) console.log('[ViewerIntegration] getObjectBounds(fullId) failed:', e);
        }
      }
      
      // Method 2: viewer.getObjectBounds with just entity ID
      if (viewer.getObjectBounds) {
        try {
          const bounds = await viewer.getObjectBounds(entityId);
          if (logAttempts) console.log('[ViewerIntegration] getObjectBounds(entityId):', bounds);
          if (bounds?.min && bounds?.max) {
            return { min: bounds.min, max: bounds.max };
          }
        } catch (e) { 
          if (logAttempts) console.log('[ViewerIntegration] getObjectBounds(entityId) failed:', e);
        }
      }
      
      // Method 3: Try getting bounds through model reference
      const models = viewer.getModels?.() || [];
      for (const model of models) {
        const mId = model.modelId || model.id;
        
        // Log model methods for debugging
        if (logAttempts) {
          const boundsMethods = Object.keys(model).filter(k => 
            typeof model[k] === 'function' && k.toLowerCase().includes('bound')
          );
          console.log(`[ViewerIntegration] Model "${mId}" bounds methods:`, boundsMethods);
        }
        
        if (model.getObjectBounds) {
          try {
            const bounds = await model.getObjectBounds(entityId);
            if (logAttempts) console.log(`[ViewerIntegration] model.getObjectBounds(${entityId}):`, bounds);
            if (bounds?.min && bounds?.max) {
              return { min: bounds.min, max: bounds.max };
            }
          } catch (e) {
            if (logAttempts) console.log(`[ViewerIntegration] model.getObjectBounds failed:`, e);
          }
        }
        
        if (model.getBounds) {
          try {
            const bounds = await model.getBounds(entityId);
            if (logAttempts) console.log(`[ViewerIntegration] model.getBounds(${entityId}):`, bounds);
            if (bounds?.min && bounds?.max) {
              return { min: bounds.min, max: bounds.max };
            }
          } catch (e) {
            if (logAttempts) console.log(`[ViewerIntegration] model.getBounds failed:`, e);
          }
        }
        
        // Try getBoundingBox
        if (model.getBoundingBox) {
          try {
            const bounds = await model.getBoundingBox(entityId);
            if (logAttempts) console.log(`[ViewerIntegration] model.getBoundingBox(${entityId}):`, bounds);
            if (bounds?.min && bounds?.max) {
              return { min: bounds.min, max: bounds.max };
            }
          } catch (e) {
            if (logAttempts) console.log(`[ViewerIntegration] model.getBoundingBox failed:`, e);
          }
        }
        
        // Try getEntity then bounds
        if (model.getEntity) {
          try {
            const entity = await model.getEntity(entityId);
            if (entity?.bounds || entity?.boundingBox) {
              const bounds = entity.bounds || entity.boundingBox;
              if (logAttempts) console.log(`[ViewerIntegration] entity.bounds:`, bounds);
              if (bounds?.min && bounds?.max) {
                return { min: bounds.min, max: bounds.max };
              }
            }
          } catch (e) {
            if (logAttempts) console.log(`[ViewerIntegration] model.getEntity failed:`, e);
          }
        }
      }
      
      // Method 4: Try tc-fab-viewer-3d wrapper
      const tcFabViewer = document.querySelector('tc-fab-viewer-3d') as any;
      if (tcFabViewer) {
        if (logAttempts) {
          const viewerMethods = Object.keys(tcFabViewer).filter(k => typeof tcFabViewer[k] === 'function');
          console.log('[ViewerIntegration] tc-fab-viewer-3d methods:', viewerMethods.filter(m => 
            m.toLowerCase().includes('bound') || m.toLowerCase().includes('object')
          ));
        }
        
        if (tcFabViewer.getObjectBounds) {
          try {
            const bounds = await tcFabViewer.getObjectBounds(modelId, entityId);
            if (logAttempts) console.log('[ViewerIntegration] tcFabViewer.getObjectBounds:', bounds);
            if (bounds?.min && bounds?.max) {
              return { min: bounds.min, max: bounds.max };
            }
          } catch (e) {
            if (logAttempts) console.log('[ViewerIntegration] tcFabViewer.getObjectBounds failed:', e);
          }
        }
        
        // Try getting viewer from tc-fab-viewer-3d
        const innerViewer = tcFabViewer.viewer || tcFabViewer._viewer;
        if (innerViewer && innerViewer !== viewer && innerViewer.getObjectBounds) {
          try {
            const bounds = await innerViewer.getObjectBounds(fullId);
            if (logAttempts) console.log('[ViewerIntegration] innerViewer.getObjectBounds:', bounds);
            if (bounds?.min && bounds?.max) {
              return { min: bounds.min, max: bounds.max };
            }
          } catch (e) {
            if (logAttempts) console.log('[ViewerIntegration] innerViewer.getObjectBounds failed:', e);
          }
        }
      }
      
      return null;
    } catch (e) {
      if (logAttempts) console.log('[ViewerIntegration] getElementBoundingBoxDirect error:', e);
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
   * Debug: Log available viewer APIs to console
   */
  private debugViewerApis(viewer: any): void {
    try {
      const viewerMethods = Object.keys(viewer)
        .filter(k => typeof viewer[k] === 'function')
        .sort();
      
      const viewerProperties = Object.keys(viewer)
        .filter(k => typeof viewer[k] !== 'function')
        .sort();
      
      console.log('[ViewerIntegration] Viewer methods:', viewerMethods);
      console.log('[ViewerIntegration] Viewer properties:', viewerProperties);
      
      // Check specific useful APIs
      const usefulApis = [
        'getModels', 'getAllObjectIds', 'getObjectIds', 'getAllEntityIds',
        'getEntitiesInBox', 'boxSelect', 'selectByBox', 'pickObject',
        'getObjectBounds', 'getObjectProperties', 'getObjects',
        'selection', 'entities', 'scene', 'getModel'
      ];
      
      const availableApis: Record<string, string> = {};
      for (const api of usefulApis) {
        if (viewer[api]) {
          availableApis[api] = typeof viewer[api];
        }
      }
      console.log('[ViewerIntegration] Available useful APIs:', availableApis);
      
      // Check selection object
      if (viewer.selection) {
        console.log('[ViewerIntegration] Selection object:', {
          type: typeof viewer.selection,
          keys: Object.keys(viewer.selection),
          methods: Object.keys(viewer.selection).filter(k => typeof viewer.selection[k] === 'function'),
          selectedModels: viewer.selection.selectedModels ? {
            type: viewer.selection.selectedModels.constructor?.name,
            size: viewer.selection.selectedModels.size || 'N/A',
            keys: viewer.selection.selectedModels instanceof Map 
              ? Array.from(viewer.selection.selectedModels.keys()) 
              : 'not a map'
          } : 'none'
        });
        
        // Try to get selection details
        if (viewer.selection.selectedModels instanceof Map) {
          viewer.selection.selectedModels.forEach((value: any, key: string) => {
            console.log(`[ViewerIntegration] Selected model "${key}":`, {
              valueType: typeof value,
              isSet: value instanceof Set,
              isArray: Array.isArray(value),
              size: value?.size || value?.length || 'unknown',
              sample: value instanceof Set 
                ? Array.from(value).slice(0, 5)
                : Array.isArray(value) 
                  ? value.slice(0, 5) 
                  : value
            });
          });
        }
      }
      
      // Check ALL models (not just first)
      const models = viewer.getModels?.() || viewer.models || [];
      console.log(`[ViewerIntegration] Total models: ${models.length}`);
      models.forEach((model: any, index: number) => {
        const modelId = model.modelId || model.id;
        console.log(`[ViewerIntegration] Model ${index}: "${modelId}"`, {
          methods: Object.keys(model).filter(k => typeof model[k] === 'function'),
          properties: Object.keys(model).filter(k => typeof model[k] !== 'function'),
          entityCount: model.entityCount || model.objectCount || 'unknown'
        });
      });
    } catch (e) {
      console.log('[ViewerIntegration] Error debugging viewer:', e);
    }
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
        entityId: parseInt(match[2], 10)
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
      return mId === modelId
        || mId === `${modelId}.trb`
        || (modelId.endsWith('.trb') && mId === modelId.slice(0, -4));
    });
    if (!model && !this._modelLookupLogged) {
      this._modelLookupLogged = true;
      const available = models.map((m: any) => m.modelId || m.id || m._id);
      console.warn(`[ViewerIntegration] getModelById: "${modelId}" not found. Available: [${available.join(', ')}]`);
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
      console.log(`[ViewerIntegration] enumerateModelEntities: Found ${models.length} models, target: ${targetModelId || 'any'}`);
      
      for (const model of models) {
        const modelId = model.modelId || model.id || 'model';
        
        // Skip markup models
        if (String(modelId).toLowerCase().includes('markup')) {
          console.log(`[ViewerIntegration] Skipping markup model: ${modelId}`);
          continue;
        }
        
        // If targetModelId specified, only process that model
        if (targetModelId && modelId !== targetModelId && !targetModelId.startsWith(modelId)) {
          console.log(`[ViewerIntegration] Skipping non-target model: ${modelId}`);
          continue;
        }
        
        console.log(`[ViewerIntegration] Enumerating entities in model: ${modelId}`, {
          modelKeys: Object.keys(model),
          modelMethods: Object.keys(model).filter(k => typeof model[k] === 'function')
        });
        
        // Try to get entity count and iterate
        const entityCount = model.entityCount || model.objectCount || model.count;
        console.log(`[ViewerIntegration] Entity count: ${entityCount}`);
        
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
            console.log(`[ViewerIntegration] Enumerated ${count} entities from iterator`);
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
            console.log('[ViewerIntegration] Trying getEntity by index...');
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
            console.log(`[ViewerIntegration] Generating ${entityCount} entity IDs based on count`);
            for (let i = 1; i <= Math.min(entityCount, 2000); i++) {
              allIds.push(`${modelId}-${i}`);
            }
          }
        }
        
        // Try TrimBim-specific API
        if (allIds.length === 0 && model.trimbim) {
          console.log('[ViewerIntegration] Trying TrimBim API...');
          const trimbim = model.trimbim;
          if (trimbim.getEntityIds) {
            const ids = await trimbim.getEntityIds();
            allIds.push(...ids.map((id: any) => `${modelId}-${id}`));
          }
        }
        
        // Try to access model's internal data
        if (allIds.length === 0) {
          console.log('[ViewerIntegration] Trying to access internal model data...');
          const internalKeys = ['_entities', '_objects', 'objectIds', 'entityIds', '_data', 'data'];
          for (const key of internalKeys) {
            const data = model[key];
            if (data) {
              console.log(`[ViewerIntegration] Found ${key}:`, {
                type: typeof data,
                isArray: Array.isArray(data),
                length: data.length || data.size || 'unknown'
              });
              if (Array.isArray(data)) {
                data.slice(0, 2000).forEach((item: any, index: number) => {
                  const id = item?.id || item?.entityId || item || index + 1;
                  allIds.push(`${modelId}-${id}`);
                });
              } else if (data instanceof Map || data instanceof Set) {
                let count = 0;
                data.forEach((item: any) => {
                  if (count < 2000) {
                    const id = typeof item === 'object' ? (item?.id || item?.entityId) : item;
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
      console.log('[ViewerIntegration] Error enumerating entities:', e);
    }
    
    console.log(`[ViewerIntegration] Total enumerated IDs: ${allIds.length}`);
    return allIds;
  }

  /**
   * Try to find elements by expanding the bounding box and using viewer's spatial query
   */
  private async findElementsByExpandedBoundingBox(
    viewer: any,
    selectedInfo: ViewerElementInfo
  ): Promise<string[]> {
    if (!selectedInfo.boundingBox) {
      return [];
    }
    
    const foundIds: string[] = [selectedInfo.id];
    const bb = selectedInfo.boundingBox;
    
    // Expand bounding box significantly to find nearby elements
    const expansion = 10; // Expand by 10 units in each direction
    const expandedBox = {
      min: { x: bb.min.x - expansion, y: bb.min.y - expansion, z: bb.min.z - expansion },
      max: { x: bb.max.x + expansion, y: bb.max.y + expansion, z: bb.max.z + expansion }
    };
    
    console.log(`[ViewerIntegration] Trying box selection with expanded bounds:`, expandedBox);
    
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
      console.log('[ViewerIntegration] Error in box selection:', e);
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
    console.log('[ViewerIntegration] Finding connected elements using IFC connectivity data...');
    
    const viewer = this.viewerInstance();
    if (!viewer) return [selectedId];
    
    // Get the model for property queries
    const models = viewer.getModels?.() || [];
    const model = models.find((m: any) => {
      const id = m.modelId || m.id;
      return id && !id.includes('markup');
    });
    
    if (!model || !model.getProperties) {
      console.log('[ViewerIntegration] No model with getProperties available');
      return [selectedId];
    }
    
    const parsed = this.parseElementId(selectedId);
    if (!parsed) {
      console.log('[ViewerIntegration] Could not parse selected element ID');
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
      console.log('[ViewerIntegration] Could not get properties for selected element');
      return [selectedId];
    }
    
    const selectedUniqueId = this.extractElementUniqueId(selectedProps);
    if (!selectedUniqueId) {
      console.log('[ViewerIntegration] Selected element has no Element Unique ID');
      return [selectedId];
    }
    
    console.log(`[ViewerIntegration] Selected element Unique ID: ${selectedUniqueId}`);
    
    // Get connected IDs for the selected element
    const selectedConnectedIds = this.extractConnectionIds(selectedProps);
    console.log(`[ViewerIntegration] Selected element connected to: ${selectedConnectedIds.join(', ')}`);
    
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
    console.log(`[ViewerIntegration] Scanning up to ${maxEntityId} entities for connectivity...`);
    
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
          
          console.log(`[ViewerIntegration] Found connected entity ${entityId} (${uniqueId}), ${toProcess.length} more to find`);
        }
      } catch (e) {
        // Skip entities that don't exist
      }
    }
    
    // Convert entity IDs back to full element IDs
    const result = Array.from(connectedEntityIds).map(entityId => `${parsed.modelId}-${entityId}`);
    console.log(`[ViewerIntegration] Found ${result.length} connected elements via IFC connectivity`);
    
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
          if (prop.name.startsWith('Connection connected object ID-') && 
              prop.value && 
              prop.value !== 'N/A') {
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
          if (prop.name === `Connection connected object ID-${index}` && 
              prop.value && 
              prop.value !== 'N/A') {
            return prop.value;
          }
        }
      }
    }
    return null;
  }

  /**
   * Get the next connected element(s) in a specific direction
   * Used for incremental "grow selection" feature
   * 
   * Direction is determined by which "end" of the selection chain to expand:
   * - 'forward' = expand from the last element in the selection order
   * - 'backward' = expand from the first element in the selection order
   * 
   * @param selectedIds Currently selected element IDs (order matters!)
   * @param direction 'forward' or 'backward'
   * @returns Array of new element IDs to add to selection (not already selected)
   */
  async getNextConnectedElements(
    selectedIds: string[], 
    direction: 'forward' | 'backward'
  ): Promise<string[]> {
    console.log(`[ViewerIntegration] Getting next connected elements (${direction}) from ${selectedIds.length} selected`);
    
    const viewer = this.viewerInstance();
    if (!viewer) return [];
    
    // Get the model for property queries
    const models = viewer.getModels?.() || [];
    const model = models.find((m: any) => {
      const id = m.modelId || m.id;
      return id && !id.includes('markup');
    });
    
    if (!model || !model.getProperties) {
      console.log('[ViewerIntegration] No model with getProperties available');
      return [];
    }
    
    // Parse all selected element IDs and maintain order
    const selectedEntityIds = new Set<number>();
    const orderedEntityIds: number[] = [];
    let modelId = '';
    
    for (const elementId of selectedIds) {
      const parsed = this.parseElementId(elementId);
      if (parsed) {
        if (!selectedEntityIds.has(parsed.entityId)) {
          selectedEntityIds.add(parsed.entityId);
          orderedEntityIds.push(parsed.entityId);
        }
        modelId = parsed.modelId;
      }
    }
    
    if (!modelId || orderedEntityIds.length === 0) return [];
    
    // Build map of Element Unique ID -> entityId for all selected elements
    const selectedUniqueIds = new Set<string>();
    const entityIdToUniqueId = new Map<number, string>();
    
    for (const entityId of selectedEntityIds) {
      const props = await this.getElementPropertiesFromModel(model, entityId);
      if (props) {
        const uniqueId = this.extractElementUniqueId(props);
        if (uniqueId) {
          selectedUniqueIds.add(uniqueId);
          entityIdToUniqueId.set(entityId, uniqueId);
        }
      }
    }
    
    // Determine which elements to expand from based on direction
    // For forward: prioritize the last added elements (end of array)
    // For backward: prioritize the first elements (start of array)
    const priorityOrder = direction === 'forward' 
      ? [...orderedEntityIds].reverse() 
      : orderedEntityIds;
    
    // Find the first unselected connection from priority elements
    // Check ALL connection slots (1-4) for each element
    for (const entityId of priorityOrder) {
      const props = await this.getElementPropertiesFromModel(model, entityId);
      if (!props) continue;
      
      // Get ALL connections from this element
      const allConnections = this.extractConnectionIds(props);
      const elementUniqueId = this.extractElementUniqueId(props);
      
      console.log(`[ViewerIntegration] Entity ${entityId} (${elementUniqueId?.slice(-8) || 'unknown'}) has ${allConnections.length} connections`);
      
      // Find connections that aren't already selected
      const unselectedConnections = allConnections.filter(
        connId => !selectedUniqueIds.has(connId)
      );
      
      console.log(`[ViewerIntegration]   - Selected connections: ${allConnections.filter(c => selectedUniqueIds.has(c)).map(c => c.slice(-8)).join(', ') || 'none'}`);
      console.log(`[ViewerIntegration]   - Unselected connections: ${unselectedConnections.map(c => c.slice(-8)).join(', ') || 'none'}`);
      
      if (unselectedConnections.length > 0) {
        // Found an element with unselected connections - find the first one
        const targetUniqueId = unselectedConnections[0];
        console.log(`[ViewerIntegration] Looking for element with unique ID: ...${targetUniqueId.slice(-12)}`);
        
        // Scan entities to find this unique ID
        // Increased range to handle larger models
        const maxEntityId = 2000;
        let scannedCount = 0;
        for (let scanEntityId = 1; scanEntityId <= maxEntityId; scanEntityId++) {
          if (selectedEntityIds.has(scanEntityId)) continue;
          
          try {
            const scanProps = await this.getElementPropertiesFromModel(model, scanEntityId);
            if (!scanProps) continue;
            scannedCount++;
            
            const scanUniqueId = this.extractElementUniqueId(scanProps);
            if (scanUniqueId === targetUniqueId) {
              console.log(`[ViewerIntegration] Found entity ${scanEntityId} for ${direction} connection (scanned ${scannedCount} entities)`);
              return [`${modelId}-${scanEntityId}`];
            }
          } catch (e) {
            // Skip
          }
        }
        
        console.log(`[ViewerIntegration] ⚠️ Could not find entity for unique ID: ...${targetUniqueId.slice(-12)} (scanned ${scannedCount} entities, max ${maxEntityId})`);
        console.log(`[ViewerIntegration] ⚠️ This may indicate the connected element is outside scan range or has no matching unique ID`);
      }
    }
    
    console.log(`[ViewerIntegration] No unselected connections found in ${direction} direction (checked ${priorityOrder.length} elements)`);
    return [];
  }

  /**
   * Extract connected element IDs from element properties
   */
  private extractConnectedIds(properties: Record<string, unknown>): string[] {
    const connectedIds: string[] = [];
    
    // Common property names for connectivity
    const connectivityProps = [
      'connectedId', 'connectedIds', 'connectedToId', 'connectedTo',
      'connectorIds', 'connectors', 'linkedElements', 'linkedIds',
      'connections', 'connectionIds', 'relatedElements'
    ];
    
    for (const propName of connectivityProps) {
      const value = properties[propName];
      if (!value) continue;
      
      if (typeof value === 'string') {
        // Could be comma-separated or single ID
        const ids = value.split(/[,;|]/).map(s => s.trim()).filter(Boolean);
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
      'systemName', 'system', 'systemId', 'systemType',
      'pipingSystem', 'ductSystem', 'hvacSystem',
      'Pset_PipingSystem', 'Pset_DuctSystem'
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
      console.log('[ViewerIntegration] Selected element has no bounding box, returning just selected');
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
        if (domainToCheck === DomainType.None || 
            cached.domain === DomainType.None || 
            cached.domain === domainToCheck) {
          sameDomainIds.push(elementId);
        }
      } else {
        // Unknown domain, include it for now
        sameDomainIds.push(elementId);
      }
    }
    
    console.log(`[ViewerIntegration] Checking spatial proximity against ${sameDomainIds.length} potential elements`);
    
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
        if (domainToCheck !== DomainType.None && 
            otherInfo.domain !== DomainType.None && 
            otherInfo.domain !== domainToCheck) {
          continue;
        }
        
        // Check if bounding boxes intersect or are within tolerance
        if (this.boundingBoxesIntersect(current.boundingBox, otherInfo.boundingBox, tolerance)) {
          connected.add(otherId);
          toProcess.push(otherInfo);
        }
        
        // Limit to prevent excessive results
        if (connected.size >= 150) {
          console.log('[ViewerIntegration] Reached maximum connected elements limit (150)');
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
      max: { x: box1.max.x + tolerance, y: box1.max.y + tolerance, z: box1.max.z + tolerance }
    };
    
    // Check for intersection using AABB test
    return (
      box1Expanded.min.x <= box2.max.x && box1Expanded.max.x >= box2.min.x &&
      box1Expanded.min.y <= box2.max.y && box1Expanded.max.y >= box2.min.y &&
      box1Expanded.min.z <= box2.max.z && box1Expanded.max.z >= box2.min.z
    );
  }

  /**
   * Query element properties from viewer
   */
  private async queryElementProperties(
    viewer: any,
    elementId: string
  ): Promise<Record<string, unknown> | null> {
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
   * Get element bounding box from viewer
   */
  private async getElementBoundingBox(
    viewer: any,
    elementId: string
  ): Promise<ViewerElementInfo['boundingBox'] | undefined> {
    try {
      if (viewer.getObjectBounds) {
        const bounds = await viewer.getObjectBounds(elementId);
        return {
          min: bounds.min,
          max: bounds.max,
        };
      }
      return undefined;
    } catch (error) {
      return undefined;
    }
  }

  /**
   * Infer domain from element properties
   */
  private inferDomain(properties: Record<string, unknown> | null): DomainType {
    if (!properties) return DomainType.None;

    const category = (properties.category as string)?.toLowerCase() || '';
    const ifcType = (properties.ifcType as string)?.toLowerCase() || '';

    // Check for pipe/piping
    if (
      category.includes('pipe') ||
      ifcType.includes('pipe') ||
      category.includes('plumbing')
    ) {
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
   * Highlight elements in the viewer by manually changing their material colors
   */
  async highlightElements(elementIds: string[], color?: string): Promise<void> {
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

    } catch (error) {
    }
  }

  /**
   * Clear highlights
   */
  async clearHighlights(): Promise<void> {
    const viewer = this.viewerInstance();
    if (!viewer) return;

    try {
      if (viewer.clearHighlights) {
        await viewer.clearHighlights();
      } else if (viewer.resetObjectsColor) {
        await viewer.resetObjectsColor();
      }

    } catch (error) {
    }
  }

  /**
   * Isolate elements (hide everything else)
   */
  async isolateElements(elementIds: string[]): Promise<void> {
    const viewer = this.viewerInstance();
    if (!viewer) return;

    try {
      if (viewer.isolateObjects) {
        await viewer.isolateObjects(elementIds);
      } else if (viewer.showOnly) {
        await viewer.showOnly(elementIds);
      }

    } catch (error) {
    }
  }

  // ============================================
  // ELEMENT VISIBILITY (TRUE HIDE — removes edges too)
  // ============================================

  /**
   * Truly hide elements by toggling the web3d model-level visibility flag.
   * Unlike `setCustomMaterial({opacity:0})`, this removes both surfaces
   * AND edges from the render passes.
   *
   * Falls back to opacity-based hiding for iframe mode and viewers
   * that do not expose `setVisibility`.
   */
  async hideElements(elementIds: string[]): Promise<void> {
    if (elementIds.length === 0) return;

    const modelGroups = this.groupElementsByModel(elementIds);
    const viewer = this.viewerInstance();

    // --- Iframe (federated) mode: opacity-based fallback ---
    if (!viewer && this.iframeBridge) {
      const entries = Array.from(modelGroups.entries()).map(([modelId, ids]) => ({
        modelId,
        entityIds: ids,
        color: '#000000',
        opacity: 0,
      }));
      this.iframeBridge.colorizeElements(entries);
      return;
    }

    if (!viewer) return;

    for (const [modelId, entityIds] of modelGroups) {
      const model = this.getModelById(viewer, modelId);
      if (!model) continue;

      // Prefer true visibility toggle (hides edges + faces)
      if (typeof model.setVisibility === 'function') {
        try { await model.setVisibility(entityIds, false); continue; } catch { /* fall through */ }
      }
      if (typeof model.setEntityVisibility === 'function') {
        try { await model.setEntityVisibility(entityIds, false); continue; } catch { /* fall through */ }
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

    const modelGroups = this.groupElementsByModel(elementIds);
    const viewer = this.viewerInstance();

    // --- Iframe mode ---
    if (!viewer && this.iframeBridge) {
      const entries = Array.from(modelGroups.entries()).map(([modelId, ids]) => ({
        modelId,
        entityIds: ids,
      }));
      this.iframeBridge.resetElementColors(entries);
      return;
    }

    if (!viewer) return;

    for (const [modelId, entityIds] of modelGroups) {
      const model = this.getModelById(viewer, modelId);
      if (!model) continue;

      if (typeof model.setVisibility === 'function') {
        try { await model.setVisibility(entityIds, true); continue; } catch { /* fall through */ }
      }
      if (typeof model.setEntityVisibility === 'function') {
        try { await model.setEntityVisibility(entityIds, true); continue; } catch { /* fall through */ }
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
   * Falls back to opacity-based hiding in iframe mode.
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

    const visibleSet = new Set(visibleElementIds);

    const all = allElementIds?.length
      ? allElementIds
      : await this.getAvailableElementIds();

    const toHide = all.filter(id => !visibleSet.has(id));

    // Restore any previous silent-filter hidden elements first
    if (this.silentFilterHiddenIds.size > 0) {
      await this.unhideElements(Array.from(this.silentFilterHiddenIds));
      this.silentFilterHiddenIds.clear();
    }

    if (toHide.length > 0) {
      await this.hideElements(toHide);
      for (const id of toHide) {
        this.silentFilterHiddenIds.add(id);
      }
    }
  }

  /**
   * Zoom to elements (fit camera to view).
   *
   * The web3d-viewer `camera.fitToView` accepts
   *   { models: Map<modelId, entityId[] | undefined> }
   * to zoom to specific entities. Falls back to fitting to the full
   * selection if the camera API is unavailable.
   */
  async zoomToElements(elementIds: string[]): Promise<void> {
    const viewer = this.viewerInstance();
    if (!viewer || elementIds.length === 0) return;

    try {
      const camera = viewer.camera;
      if (!camera?.fitToView) return;

      // Build Map<modelId, entityId[]> from composite element IDs
      const modelGroups = this.groupElementsByModel(elementIds);
      if (modelGroups.size > 0) {
        await camera.fitToView({ models: modelGroups });
      } else {
        // Fallback: fit to entire scene if IDs couldn't be parsed
        await camera.fitToView();
      }
    } catch (error) {
      console.error('[ViewerIntegration] zoomToElements error:', error);
    }
  }

  /**
   * Select elements in the viewer and zoom to fit them
   */
  async selectAndZoomToElements(elementIds: string[]): Promise<void> {
    if (!elementIds.length) return;
    await this.selectElementsInViewer(elementIds);
    await this.zoomToElements(elementIds);
  }

  // ============================================
  // ASSEMBLY CREATION MODE (delegated to state machine)
  // ============================================

  /**
   * Enter assembly creation mode.
   * Delegates to the state machine for state tracking and to this service
   * for visual effects (ghosting assigned elements).
   */
  async enterAssemblyCreationMode(assemblies: IFabItem[], extraExcludeIds?: string[]): Promise<void> {
    const assignedIds = new Set<string>();
    for (const assembly of assemblies) {
      if (assembly.itemIds) {
        for (const id of assembly.itemIds) {
          assignedIds.add(id);
        }
      }
    }
    if (extraExcludeIds) {
      for (const id of extraExcludeIds) {
        assignedIds.add(id);
      }
    }

    this.stateMachine.setAssignedElementIds(assignedIds);

    await this.clearAllColors();

    const ids = Array.from(assignedIds);
    if (ids.length > 0) {
      await this.colorizeElements(ids, '#000000', 0);
    }
  }

  /**
   * Exit assembly creation mode and restore the active color mode.
   */
  async exitAssemblyCreationMode(
    colorByMode: string,
    assemblies: IFabItem[],
    workPackages: IFabItem[]
  ): Promise<void> {
    this.stateMachine.setAssignedElementIds(new Set());

    await this.clearAllColors();

    const allElementIds = await this.getAvailableElementIds();

    switch (colorByMode) {
      case 'assemblies':
        await this.colorizeByAssemblies(assemblies, allElementIds);
        break;
      case 'workPackages':
        await this.colorizeByWorkPackages(workPackages, assemblies, allElementIds);
        break;
      case 'status':
        await this.colorizeByStatus(assemblies, allElementIds);
        break;
      default:
        break;
    }
  }

  /**
   * Whether assembly creation mode is currently active.
   */
  isCreationModeActive(): boolean {
    return this.stateMachine.isCreationMode();
  }

  /**
   * Filter selection events during creation mode.
   * @deprecated Use stateMachine.interceptSelection() instead.
   */
  filterSelectionForCreationMode(elementIds: string[]): string[] {
    return this.stateMachine.interceptSelection(elementIds);
  }

  /**
   * @deprecated Use stateMachine.updateExpansionMaps() instead.
   */
  setWpAssemblyExpansionMap(assemblies: IFabItem[], editingWpId: string | null): void {
    this.stateMachine.updateExpansionMaps(assemblies, []);
  }

  /**
   * @deprecated Use stateMachine.updateExpansionMaps() instead.
   */
  clearWpAssemblyExpansionMap(): void {
    this.stateMachine.updateExpansionMaps([], []);
  }

  /**
   * @deprecated Use stateMachine.interceptSelection() instead.
   */
  expandSelectionForWpAssemblies(elementIds: string[]): string[] {
    return this.stateMachine.interceptSelection(elementIds);
  }

  /**
   * Add newly created assembly elements to the hidden set during creation mode.
   * ("Create & Continue" flow). Hides the new elements so they can't be re-selected.
   */
  async addToCreationModeHiddenElements(elementIds: string[]): Promise<void> {
    if (!this.stateMachine.isCreationMode()) return;

    this.stateMachine.addAssignedElementIds(elementIds);

    if (elementIds.length > 0) {
      await this.colorizeElements(elementIds, '#000000', 0);
    }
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

    // Set the programmatic selection flag so iframe selection events are suppressed.
    // Without this, the selection event from the iframe triggers onIframeSelectionChanged
    // which may filter/re-select, creating a loop that clears the selection.
    this.isProgrammaticSelection.set(true);
    try {
      const selected = await this.selectElementsInViewer(assembly.itemIds);
      console.log(`[ViewerIntegration] highlightAssembly: selected=${selected}, items=${assembly.itemIds.length}, iframeBridge=${!!this.iframeBridge}`);

      // Zoom the camera to fit the selected assembly elements
      if (this.iframeBridge?.fitToSelection) {
        this.iframeBridge.fitToSelection();
      } else {
        await this.zoomToElements(assembly.itemIds);
      }

      // Allow a small delay for the viewer to process the selection before
      // re-enabling event handling (the iframe fires events asynchronously).
      await new Promise(resolve => setTimeout(resolve, 500));
    } finally {
      this.isProgrammaticSelection.set(false);
    }
  }

  /**
   * Zoom the camera to fit the current selection.
   */
  fitToSelection(): void {
    if (this.iframeBridge?.fitToSelection) {
      this.iframeBridge.fitToSelection();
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
   * postMessage via iframe bridge (federated mode).
   *
   * @param opacity 0 = fully transparent (hidden), 1 = fully opaque (default)
   */
  async colorizeElements(elementIds: string[], color: string, opacity?: number): Promise<void> {
    if (elementIds.length === 0) return;

    const modelGroups = this.groupElementsByModel(elementIds);
    if (modelGroups.size === 0) {
      console.warn('[ViewerIntegration] colorizeElements: No model groups parsed from element IDs.');
      return;
    }

    const viewer = this.viewerInstance();

    // ----- Federated (iframe) mode: use postMessage bridge -----
    if (!viewer && this.iframeBridge) {
      const entries = Array.from(modelGroups.entries()).map(([modelId, ids]) => ({
        modelId,
        entityIds: ids,
        color,
        ...(opacity !== undefined ? { opacity } : {}),
      }));
      this.iframeBridge.colorizeElements(entries);

      for (const elementId of elementIds) {
        this.colorizedElements.set(elementId, color);
      }
      return;
    }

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
          console.warn(`[ViewerIntegration] colorizeElements: model not found for "${modelId}"`);
          continue;
        }

        if (typeof model.setCustomMaterial === 'function') {
          await model.setCustomMaterial(entityIds, materialProps);
          appliedCount += entityIds.length;
        } else {
          console.warn(`[ViewerIntegration] colorizeElements: model has no setCustomMaterial`);
        }
      }

      for (const elementId of elementIds) {
        this.colorizedElements.set(elementId, color);
      }

      console.log(`[ViewerIntegration] colorizeElements: applied ${color} to ${appliedCount} entities, requesting redraw`);
      this.requestViewerRedraw(viewer);
    } catch (error) {
      console.error('[ViewerIntegration] colorizeElements error:', error);
    }
  }

  /**
   * Clear colors from specific elements (reset to default).
   * Uses model.resetCustomMaterials (direct) or postMessage (iframe).
   */
  async clearElementColors(elementIds: string[]): Promise<void> {
    if (elementIds.length === 0) return;

    const modelGroups = this.groupElementsByModel(elementIds);
    const viewer = this.viewerInstance();

    // ----- Federated (iframe) mode -----
    if (!viewer && this.iframeBridge) {
      const entries = Array.from(modelGroups.entries()).map(([modelId, ids]) => ({
        modelId,
        entityIds: ids,
      }));
      this.iframeBridge.resetElementColors(entries);

      for (const elementId of elementIds) {
        this.colorizedElements.delete(elementId);
      }
      return;
    }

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

    const modelGroups = this.groupElementsByModel(elementIds);
    const viewer = this.viewerInstance();

    // ----- Federated (iframe) mode -----
    if (!viewer && this.iframeBridge) {
      const entries = Array.from(modelGroups.entries()).map(([modelId, ids]) => ({
        modelId,
        entityIds: ids,
        color: GHOST_COLOR,
        opacity: GHOST_OPACITY,
      }));
      this.iframeBridge.colorizeElements(entries);

      for (const elementId of elementIds) {
        this.colorizedElements.set(elementId, GHOST_COLOR);
      }
      return;
    }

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
   * Unassigned elements are ghosted (grey + semi-transparent).
   */
  async colorizeByAssemblies(assemblies: IFabItem[], allElementIds: string[]): Promise<void> {
    const viewer = this.viewerInstance();
    console.log('[ViewerIntegration] colorizeByAssemblies', {
      assemblies: assemblies.length,
      allElementIds: allElementIds.length,
      hasViewer: !!viewer,
      hasWaitForRender: typeof viewer?.waitForRender === 'function',
      hasCameraFitToView: typeof viewer?.camera?.fitToView === 'function',
    });

    await this.clearAllColors();
    await this.resetElementsTransparency(allElementIds);

    const assignedIds = new Set<string>();

    // Colorize each assembly's elements
    for (const assembly of assemblies) {
      if (assembly.itemIds && assembly.itemIds.length > 0 && assembly.assemblyColor) {
        console.log('[ViewerIntegration] Colorizing assembly', {
          name: assembly.name,
          color: assembly.assemblyColor,
          elementCount: assembly.itemIds.length
        });
        await this.colorizeElements(assembly.itemIds, assembly.assemblyColor);
        assembly.itemIds.forEach(id => assignedIds.add(id));
      } else {
        console.warn('[ViewerIntegration] Skipping assembly (no color or elements)', {
          name: assembly.name,
          hasColor: !!assembly.assemblyColor,
          hasElements: !!(assembly.itemIds && assembly.itemIds.length > 0)
        });
      }
    }

    // Ghost unassigned elements
    const unassignedIds = allElementIds.filter(id => !assignedIds.has(id));
    console.log('[ViewerIntegration] Ghosting unassigned elements', {
      unassignedCount: unassignedIds.length,
      assignedCount: assignedIds.size
    });
    if (unassignedIds.length > 0) {
      await this.setElementsGhosted(unassignedIds);
    }
  }

  /**
   * Colorize the model by work package colors.
   * Each WP's elements are colored with the WP's own color. This includes:
   *  - Assembly elements (assemblies assigned to the WP)
   *  - Loose part elements (elements directly in the WP, not in any assembly)
   * Unassigned elements are ghosted (grey + semi-transparent).
   */
  async colorizeByWorkPackages(
    workPackages: IFabItem[],
    assemblies: IFabItem[],
    allElementIds: string[]
  ): Promise<void> {
    console.log('[ViewerIntegration] colorizeByWorkPackages - Starting', {
      wpCount: workPackages.length,
      assembliesCount: assemblies.length,
      allElementIdsCount: allElementIds.length,
      workPackages: workPackages.map(wp => ({
        id: wp.id,
        name: wp.name,
        color: wp.workPackageColor
      }))
    });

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
    const unassignedIds = allElementIds.filter(id => !assignedIds.has(id));
    console.log('[ViewerIntegration] Ghosting unassigned elements', {
      unassignedCount: unassignedIds.length,
      assignedCount: assignedIds.size
    });
    if (unassignedIds.length > 0) {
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
        assembly.itemIds.forEach(id => assignedIds.add(id));
      }
    }

    // Unassigned elements get the "None" status color (not ghosted)
    const unassignedIds = allElementIds.filter(id => !assignedIds.has(id));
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
  // CLEANUP
  // ============================================

  /**
   * Clear all cached data
   */
  clearCache(): void {
    this.elementMappings.clear();
  }

  /**
   * Disconnect from viewer
   */
  disconnect(): void {
    this.viewerInstance.set(null);
    this.currentModelId.set('');
    this.clearCache();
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
        } catch (e) {
        }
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
            }
          });
        } catch (e) {
        }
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
        } catch (e) {
        }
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
            for (const obj of objects.slice(0, 100)) { // Limit to first 100 objects for performance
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
        } catch (e) {
        }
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
      'FabricationAssembly'
    ];

    // Filter for assembly-related property sets
    const assemblyPropertySets = propertySets.filter((ps: any) => {
      const name = (ps.name || ps.setName || ps.propertySetName || '').trim();
      if (!name) return false;
      
      // Check exact matches first
      if (ASSEMBLY_PSET_NAMES.some(n => name === n || name === `${n}_${modelId}`)) {
        return true;
      }
      
      // Check case-insensitive partial matches
      const lowerName = name.toLowerCase();
      return lowerName.includes('assembly') || 
             lowerName.includes('spool') || 
             lowerName.includes('fab_') ||
             (lowerName.startsWith('fab') && lowerName.includes('assembly'));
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
        const assemblyId = properties.assemblyId || 
                          properties.id || 
                          properties.spoolId ||
                          properties.guid ||
                          pset.id ||
                          `assembly-${Date.now()}-${Math.random()}`;

        // Extract name
        const name = properties.name || 
                    properties.assemblyName || 
                    properties.spoolName ||
                    properties.displayName ||
                    `Assembly ${assemblyId.substring(0, 8)}`;

        // Extract element IDs (C2F stores as comma-separated string or array)
        const elementIds = this.parseElementIds(
          properties.elementIds || 
          properties.elements || 
          properties.elementList ||
          properties.objectIds ||
          []
        );

        // Extract domain/type
        const domain = this.inferDomain(properties);

        // Extract color (C2F uses hex colors)
        const color = properties.color || 
                     properties.assemblyColor || 
                     properties.spoolColor ||
                     this.getDefaultColorForDomain(domain);

        // Extract status (C2F status values)
        const status = properties.status || 
                      properties.assemblyStatus || 
                      properties.spoolStatus ||
                      'None';

        // Extract ready flag
        const ready = properties.ready !== undefined 
          ? Boolean(properties.ready) 
          : (status !== 'None' && status !== 'Draft');

        // Extract work package ID
        const workPackageId = properties.workPackageId || 
                              properties.workPackage || 
                              properties.wpId ||
                              undefined;

        // Extract metadata
        const createdBy = properties.createdBy || 
                         properties.createdByUser || 
                         properties.author ||
                         undefined;

        const createdDate = properties.createdDate || 
                           properties.createdAt || 
                           properties.dateCreated ||
                           undefined;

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
      } catch (error) {
      }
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
      return elements.map((el: any) => {
        if (typeof el === 'string') return el;
        return el.id || el.elementId || el.externalId || el.guid || String(el);
      }).filter(Boolean);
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
            return elements.split(sep).map((s: string) => s.trim()).filter(Boolean);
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
              return name.includes('workpackage') || 
                     name.includes('work_package') || 
                     name.includes('wp') ||
                     (name.includes('fab') && name.includes('work'));
            });
          }
        } catch (e) {
          // Continue
        }
      }

      // Parse property sets into work packages
      const workPackages = this.parseWorkPackagesFromPropertySets(propertySets, modelId);

      return workPackages;
    } catch (error) {
      return [];
    }
  }

  /**
   * Parse property sets into IFabItem work package format (C2F-style)
   */
  private parseWorkPackagesFromPropertySets(propertySets: any[], modelId: string): IFabItem[] {
    const workPackages: IFabItem[] = [];

    if (!propertySets || propertySets.length === 0) {
      return workPackages;
    }

    // C2F work package property set naming conventions
    const WP_PSET_NAMES = [
      'FAB_WorkPackage',
      'FAB_WP',
      'WorkPackage',
      'Work_Package',
      'WP'
    ];

    // Filter for work package property sets
    const wpPropertySets = propertySets.filter((ps: any) => {
      const name = (ps.name || ps.setName || ps.propertySetName || '').trim();
      if (!name) return false;
      
      // Check exact matches
      if (WP_PSET_NAMES.some(n => name === n || name === `${n}_${modelId}`)) {
        return true;
      }
      
      // Check case-insensitive partial matches
      const lowerName = name.toLowerCase();
      return lowerName.includes('workpackage') || 
             lowerName.includes('work_package') || 
             (lowerName.includes('fab') && lowerName.includes('work')) ||
             (lowerName === 'wp' || lowerName.startsWith('wp_'));
    });


    // Parse each property set into an IFabItem
    for (const pset of wpPropertySets) {
      try {
        const properties = pset.properties || pset.data || pset.values || {};
        
        // Extract work package ID
        const wpId = properties.workPackageId || 
                    properties.id || 
                    properties.wpId ||
                    properties.guid ||
                    pset.id ||
                    `wp-${Date.now()}-${Math.random()}`;

        // Extract name
        const name = properties.name || 
                    properties.workPackageName || 
                    properties.wpName ||
                    properties.displayName ||
                    `Work Package ${wpId.substring(0, 8)}`;

        // Extract description
        const description = properties.description || 
                           properties.desc ||
                           properties.notes ||
                           undefined;

        // Extract status
        const status = properties.status || 
                      properties.wpStatus ||
                      'Active';

        // Extract metadata
        const createdBy = properties.createdBy || 
                         properties.createdByUser || 
                         undefined;

        const createdDate = properties.createdDate || 
                           properties.createdAt || 
                           undefined;

        // Extract or auto-assign work package color
        const usedColors = workPackages.map(wp => wp.workPackageColor).filter(Boolean) as string[];
        const wpColor = properties.color || 
                        properties.workPackageColor || 
                        getNextWorkPackageColor(usedColors);

        const workPackage: IFabItem = {
          fabItemType: 'wp',
          id: `${modelId}::${String(wpId)}`,
          name: String(name),
          description: description ? String(description) : undefined,
          workPackageColor: String(wpColor),
          fabDataWorkPackage: {
            status: String(status),
          },
          createdBy: createdBy ? String(createdBy) : undefined,
          createdDate: createdDate ? new Date(createdDate) : undefined,
          modelInfo: {
            modelId: modelId,
            versionId: pset.versionId || '',
            name: pset.modelName || modelId,
            isLoaded: true,
          },
        };

        workPackages.push(workPackage);
      } catch (error) {
      }
    }

    return workPackages;
  }
}

