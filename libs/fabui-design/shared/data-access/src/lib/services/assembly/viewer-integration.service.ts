/**
 * Viewer Integration Service
 *
 * Handles the integration between the Web3D viewer and assembly management.
 * This service bridges viewer events (selection, highlighting) with the assembly facade.
 */

import { Injectable, inject, signal } from '@angular/core';
import { AssemblyFacade } from '../../+state/assembly/assembly.facade';
import { DomainType, IFabItem } from '../../models/assembly.model';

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

@Injectable({ providedIn: 'root' })
export class ViewerIntegrationService {
  private assemblyFacade = inject(AssemblyFacade);

  // Current viewer instance reference
  private viewerInstance = signal<any>(null);

  // Current model ID
  private currentModelId = signal<string>('');

  // Element ID mappings (viewer ID <-> external ID)
  private elementMappings = new Map<string, ViewerElementInfo>();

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

      // Update facade with selected IDs
      this.assemblyFacade.setSelectedElements(allSelectedIds);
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
      
      // Update the assembly facade with selected element IDs
      this.assemblyFacade.setSelectedElements(selectedIds);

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
   * Programmatically select elements in the 3D viewer
   * This tries various viewer APIs to make elements appear selected
   */
  async selectElementsInViewer(elementIds: string[]): Promise<boolean> {
    const viewer = this.viewerInstance();
    
    if (!viewer) {
      return false;
    }

    // Log available viewer APIs for debugging
    const viewerMethods = Object.keys(viewer).filter(k => typeof viewer[k] === 'function');
    const viewerProps = Object.keys(viewer).filter(k => typeof viewer[k] !== 'function');
    
    if (viewer.selection) {
      if (typeof viewer.selection === 'object') {
        const selMethods = Object.keys(viewer.selection).filter(k => typeof viewer.selection[k] === 'function');
        const selProps = Object.keys(viewer.selection).filter(k => typeof viewer.selection[k] !== 'function');
      }
    }

    try {
      // Try various viewer selection APIs
      if (viewer.select && typeof viewer.select === 'function') {
        await viewer.select(elementIds);
        return true;
      }
      
      if (viewer.setSelection && typeof viewer.setSelection === 'function') {
        await viewer.setSelection(elementIds);
        return true;
      }
      
      if (viewer.selectObjects && typeof viewer.selectObjects === 'function') {
        await viewer.selectObjects(elementIds);
        return true;
      }
      
      if (viewer.selection && typeof viewer.selection.set === 'function') {
        await viewer.selection.set(elementIds);
        return true;
      }
      
      if (viewer.selection && typeof viewer.selection.select === 'function') {
        await viewer.selection.select(elementIds);
        return true;
      }
      
      if (viewer.selection && typeof viewer.selection.add === 'function') {
        await viewer.selection.add(elementIds);
        return true;
      }

      // Try to access models and select on them
      const models = viewer.getModels?.() || viewer.models;
      
      if (models && models.length > 0) {
        for (const model of models) {
          if (model.select && typeof model.select === 'function') {
            await model.select(elementIds);
            return true;
          }
          if (model.setSelection && typeof model.setSelection === 'function') {
            await model.setSelection(elementIds);
            return true;
          }
          if (model.addToSelection && typeof model.addToSelection === 'function') {
            await model.addToSelection(elementIds);
            return true;
          }
        }
        
        // Try model-specific selection with model ID prefix
        // The viewer might expect element IDs in format "modelId-entityId"
        const firstModel = models[0];
        const modelId = firstModel.modelId || firstModel.id;
        if (modelId) {
          const prefixedIds = elementIds.map(id => `${modelId}-${id}`);
          
          if (viewer.selection && viewer.selection.selectedModels instanceof Map) {
            // Try direct manipulation of selection map
            
            // Parse numeric entity IDs from the element IDs
            const numericIds = elementIds
              .map(id => {
                const match = id.match(/(\d+)/);
                return match ? parseInt(match[1], 10) : null;
              })
              .filter((n): n is number => n !== null);
            
            if (numericIds.length > 0) {
              
              // Try to add to selection map and dispatch event
              try {
                viewer.selection.selectedModels.set(modelId, numericIds);
                
                // Try to dispatch a selection change event
                if (viewer.dispatchEvent && typeof viewer.dispatchEvent === 'function') {
                  viewer.dispatchEvent(new CustomEvent('selection', { 
                    detail: { count: numericIds.length, origin: 'api' }
                  }));
                  return true;
                }
              } catch (e) {
              }
            }
          }
        }
      }

      // Last resort: Try to use the tc-fab-viewer-3d wrapper element
      const tcFabViewer = document.querySelector('tc-fab-viewer-3d') as any;
      if (tcFabViewer) {
        
        const wrapperMethods = Object.keys(tcFabViewer)
          .filter(k => typeof tcFabViewer[k] === 'function')
          .filter(k => k.toLowerCase().includes('select') || k.toLowerCase().includes('highlight'));
        
        for (const method of wrapperMethods) {
          try {
            tcFabViewer[method](elementIds);
            return true;
          } catch (e) {
          }
        }
      }

      return false;
    } catch (error) {
      return false;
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
      return [];
    }

    try {
      // Log available viewer APIs
      const relevantMethods = Object.keys(viewer)
        .filter(k => typeof viewer[k] === 'function')
        .filter(k => k.toLowerCase().includes('object') || 
                    k.toLowerCase().includes('entity') || 
                    k.toLowerCase().includes('element') ||
                    k.toLowerCase().includes('id') ||
                    k.toLowerCase().includes('all'));
      
      // Try various ways to get element IDs
      if (viewer.getAllObjectIds && typeof viewer.getAllObjectIds === 'function') {
        const ids = await viewer.getAllObjectIds();
        return ids || [];
      }
      
      if (viewer.getObjectIds && typeof viewer.getObjectIds === 'function') {
        const ids = await viewer.getObjectIds();
        return ids || [];
      }
      
      if (viewer.getAllEntityIds && typeof viewer.getAllEntityIds === 'function') {
        const ids = await viewer.getAllEntityIds();
        return ids || [];
      }

      // Try to get from models
      const models = viewer.getModels?.() || viewer.models;
      
      if (models && models.length > 0) {
        const allIds: string[] = [];
        for (const model of models) {
          const modelId = model.modelId || model.id || 'unknown';
          
          // Log model methods for debugging
          const modelMethods = Object.keys(model)
            .filter(k => typeof model[k] === 'function')
            .filter(k => k.toLowerCase().includes('object') || 
                        k.toLowerCase().includes('entity') || 
                        k.toLowerCase().includes('id') ||
                        k.toLowerCase().includes('all'));
          
          let modelIds: any[] = [];
          
          if (model.getAllObjectIds && typeof model.getAllObjectIds === 'function') {
            modelIds = await model.getAllObjectIds();
          } else if (model.getObjectIds && typeof model.getObjectIds === 'function') {
            modelIds = await model.getObjectIds();
          } else if (model.getAllEntityIds && typeof model.getAllEntityIds === 'function') {
            modelIds = await model.getAllEntityIds();
          } else if (model.getEntityIds && typeof model.getEntityIds === 'function') {
            modelIds = await model.getEntityIds();
          } else if (model.objectIds) {
            modelIds = model.objectIds;
          } else if (model.entityIds) {
            modelIds = model.entityIds;
          }
          
          // Try to get entity count for iteration
          if (modelIds.length === 0) {
            const entityCount = model.entityCount || model.objectCount;
            if (entityCount && entityCount > 0) {
              // Generate IDs based on count
              for (let i = 1; i <= Math.min(entityCount, 1000); i++) {
                modelIds.push(i);
              }
            }
          }
          
          // Convert to strings with model prefix
          if (modelIds && modelIds.length > 0) {
            const prefixedIds = modelIds.map((id: any) => `${modelId}-${id}`);
            allIds.push(...prefixedIds);
          }
          
          // Also try to traverse the model's scene graph
          if (model.root && allIds.length === 0) {
            const rootIds = this.traverseSceneGraph(model.root, modelId, 100);
            if (rootIds.length > 0) {
              allIds.push(...rootIds);
            }
          }
        }
        
        if (allIds.length > 0) {
          return allIds;
        }
      }

      return [];
    } catch (error) {
      return [];
    }
  }
  
  /**
   * Traverse scene graph to find entity IDs
   */
  private traverseSceneGraph(node: any, modelId: string, maxDepth: number): string[] {
    const ids: string[] = [];
    if (!node || maxDepth <= 0) return ids;
    
    try {
      // Check if node has an ID
      const nodeId = node.entityId || node.id || node.objectId;
      if (nodeId !== undefined && nodeId !== null) {
        ids.push(`${modelId}-${nodeId}`);
      }
      
      // Traverse children
      const children = node.children || node._children || [];
      if (Array.isArray(children)) {
        for (const child of children.slice(0, 50)) { // Limit children to prevent infinite loops
          ids.push(...this.traverseSceneGraph(child, modelId, maxDepth - 1));
          if (ids.length >= 1000) break; // Limit total
        }
      }
    } catch (e) {
      // Ignore traversal errors
    }
    
    return ids;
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

  /**
   * Show all elements (cancel isolation)
   */
  async showAllElements(): Promise<void> {
    const viewer = this.viewerInstance();
    if (!viewer) return;

    try {
      if (viewer.showAll) {
        await viewer.showAll();
      } else if (viewer.resetVisibility) {
        await viewer.resetVisibility();
      }

    } catch (error) {
    }
  }

  /**
   * Apply filter to viewer - show only elements matching filter criteria
   * @param visibleElementIds Array of element IDs that should be visible
   */
  async applyFilter(visibleElementIds: string[]): Promise<void> {
    const viewer = this.viewerInstance();
    if (!viewer) return;

    try {
      // If no filters (all visible), show all
      if (visibleElementIds.length === 0) {
        await this.showAllElements();
        return;
      }

      // Use isolateObjects to show only filtered elements
      if (viewer.isolateObjects) {
        await viewer.isolateObjects(visibleElementIds);
      } else if (viewer.showOnly) {
        await viewer.showOnly(visibleElementIds);
      } else if (viewer.setVisibility) {
        // Alternative: set visibility for each element
        // This would require getting all elements first and setting visibility individually
      }

    } catch (error) {
    }
  }

  /**
   * Zoom to elements (fit to view)
   */
  async zoomToElements(elementIds: string[]): Promise<void> {
    const viewer = this.viewerInstance();
    if (!viewer) return;

    try {
      if (viewer.zoomToObjects) {
        await viewer.zoomToObjects(elementIds);
      } else if (viewer.fitToView) {
        await viewer.fitToView(elementIds);
      }

    } catch (error) {
    }
  }

  // ============================================
  // ASSEMBLY HELPERS
  // ============================================

  /**
   * Highlight a assembly's elements
   */
  async highlightAssembly(assembly: IFabItem): Promise<void> {
    if (!assembly.itemIds || assembly.itemIds.length === 0) return;

    await this.highlightElements(assembly.itemIds, assembly.assemblyColor);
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
   * Colorize elements with a specific color (permanent until cleared)
   * This applies the color to elements in the 3D viewer
   */
  async colorizeElements(elementIds: string[], color: string): Promise<void> {
    const viewer = this.viewerInstance();
    if (!viewer || elementIds.length === 0) return;

    try {

      // Try various viewer APIs for setting element colors
      if (viewer.setObjectsColor && typeof viewer.setObjectsColor === 'function') {
        await viewer.setObjectsColor(elementIds, color);
      } else if (viewer.setElementColors && typeof viewer.setElementColors === 'function') {
        await viewer.setElementColors(elementIds, color);
      } else if (viewer.setMaterialColor && typeof viewer.setMaterialColor === 'function') {
        // Apply to each element individually
        for (const elementId of elementIds) {
          await viewer.setMaterialColor(elementId, color);
        }
      } else if (viewer.colorize && typeof viewer.colorize === 'function') {
        await viewer.colorize(elementIds, color);
      } else {
        // Fallback: Try to access model and set material properties directly
        const models = viewer.getModels?.();
        if (models && models.length > 0) {
          for (const model of models) {
            if (model.setObjectColor) {
              for (const elementId of elementIds) {
                try {
                  await model.setObjectColor(elementId, color);
                } catch (e) {
                  // Element might not be in this model, continue
                }
              }
            }
          }
        } else {
        }
      }

      // Track colorized elements
      for (const elementId of elementIds) {
        this.colorizedElements.set(elementId, color);
      }

    } catch (error) {
    }
  }

  /**
   * Clear colors from specific elements (reset to default)
   */
  async clearElementColors(elementIds: string[]): Promise<void> {
    const viewer = this.viewerInstance();
    if (!viewer || elementIds.length === 0) return;

    try {

      if (viewer.resetObjectsColor && typeof viewer.resetObjectsColor === 'function') {
        await viewer.resetObjectsColor(elementIds);
      } else if (viewer.clearObjectColors && typeof viewer.clearObjectColors === 'function') {
        await viewer.clearObjectColors(elementIds);
      } else if (viewer.resetMaterialColor && typeof viewer.resetMaterialColor === 'function') {
        for (const elementId of elementIds) {
          await viewer.resetMaterialColor(elementId);
        }
      } else {
        // Fallback: Try model-level API
        const models = viewer.getModels?.();
        if (models && models.length > 0) {
          for (const model of models) {
            if (model.resetObjectColor) {
              for (const elementId of elementIds) {
                try {
                  await model.resetObjectColor(elementId);
                } catch (e) {
                  // Element might not be in this model, continue
                }
              }
            }
          }
        }
      }

      // Remove from tracking
      for (const elementId of elementIds) {
        this.colorizedElements.delete(elementId);
      }

    } catch (error) {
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
   * Load assemblies from the model using C2F-style property set querying
   * This queries the viewer for property sets containing assembly information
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
          id: String(assemblyId),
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

        const workPackage: IFabItem = {
          fabItemType: 'wp',
          id: String(wpId),
          name: String(name),
          description: description ? String(description) : undefined,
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

