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
      // Listen for selection changes
      viewer.addEventListener?.('selectionChanged', (event: any) => {
        this.handleSelectionChange(event);
      });

      // Listen for object click events
      viewer.addEventListener?.('objectClicked', (event: any) => {
        this.handleObjectClick(event);
      });

      console.log('✅ Viewer event listeners set up for assembly integration');
    } catch (error) {
      console.warn('⚠️ Could not set up viewer listeners:', error);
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

      console.log(`🎯 Selection changed: ${selectedIds.length} elements selected`);
    } catch (error) {
      console.warn('⚠️ Error handling selection change:', error);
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
        console.log('🖱️ Object clicked:', elementInfo);
      }
    } catch (error) {
      console.warn('⚠️ Error handling object click:', error);
    }
  }

  /**
   * Manually update selected elements (for testing or external triggers)
   */
  updateSelection(elementIds: string[]): void {
    this.assemblyFacade.setSelectedElements(elementIds);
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
      console.warn(`⚠️ Could not get element info for ${elementId}:`, error);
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
   * Highlight elements in the viewer
   */
  async highlightElements(elementIds: string[], color?: string): Promise<void> {
    const viewer = this.viewerInstance();
    if (!viewer) return;

    try {
      if (viewer.highlightObjects) {
        await viewer.highlightObjects(elementIds, { color });
      } else if (viewer.setObjectsColor) {
        await viewer.setObjectsColor(elementIds, color || '#ffaa00');
      }

      console.log(`✨ Highlighted ${elementIds.length} elements`);
    } catch (error) {
      console.warn('⚠️ Could not highlight elements:', error);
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

      console.log('🧹 Cleared highlights');
    } catch (error) {
      console.warn('⚠️ Could not clear highlights:', error);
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

      console.log(`👁️ Isolated ${elementIds.length} elements`);
    } catch (error) {
      console.warn('⚠️ Could not isolate elements:', error);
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

      console.log('👁️ Showing all elements');
    } catch (error) {
      console.warn('⚠️ Could not show all elements:', error);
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

      console.log(`🔍 Zoomed to ${elementIds.length} elements`);
    } catch (error) {
      console.warn('⚠️ Could not zoom to elements:', error);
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
   * Load assemblies from the model
   * This queries the viewer for property sets or other data sources containing assembly information
   */
  async loadAssembliesFromModel(modelId: string): Promise<IFabItem[]> {
    const viewer = this.viewerInstance();
    if (!viewer) {
      console.log('📦 No viewer instance available for loading assemblies');
      return [];
    }

    try {
      // Get models from viewer
      const models = await viewer.getModels?.();
      if (!models || models.length === 0) {
        console.log('📦 No models loaded in viewer');
        return [];
      }

      // Find the specific model
      const model = models.find((m: any) => m.modelId === modelId);
      if (!model) {
        console.log(`📦 Model ${modelId} not found in viewer`);
        return [];
      }

      // TODO: Query property sets from the model
      // In C2F, assemblies are stored in property sets with structure like:
      // - Property set name: "FAB_Assembly" or similar
      // - Properties: assemblyId, name, elementIds, color, status, etc.
      
      // For now, try to query property sets if the API is available
      let assemblies: IFabItem[] = [];

      // Try different viewer API methods to get property sets
      if (viewer.getPropertySets) {
        const propertySets = await viewer.getPropertySets(modelId);
        assemblies = this.parseAssembliesFromPropertySets(propertySets);
      } else if (viewer.queryPropertySets) {
        const propertySets = await viewer.queryPropertySets({ modelId });
        assemblies = this.parseAssembliesFromPropertySets(propertySets);
      } else {
        // If no property set API, assemblies might be stored elsewhere
        // For now, return empty - assemblies will be created fresh
        console.log('📦 No property set API available, returning empty assemblies');
      }

      console.log(`📦 Loaded ${assemblies.length} assemblies from model ${modelId}`);
      return assemblies;
    } catch (error) {
      console.warn('⚠️ Error loading assemblies from model:', error);
      return [];
    }
  }

  /**
   * Parse property sets into IFabItem assembly format
   */
  private parseAssembliesFromPropertySets(propertySets: any[]): IFabItem[] {
    const assemblies: IFabItem[] = [];

    if (!propertySets || propertySets.length === 0) {
      return assemblies;
    }

    // Filter for assembly-related property sets
    // In C2F, these might be named "FAB_Assembly", "Spool", "Assembly", etc.
    const assemblyPropertySets = propertySets.filter((ps: any) => {
      const name = (ps.name || ps.setName || '').toLowerCase();
      return name.includes('assembly') || name.includes('spool') || name.includes('fab');
    });

    // Parse each property set into an IFabItem
    for (const pset of assemblyPropertySets) {
      try {
        const properties = pset.properties || pset.data || {};
        
        const assembly: IFabItem = {
          fabItemType: 'assembly',
          id: properties.assemblyId || properties.id || `assembly-${Date.now()}-${Math.random()}`,
          name: properties.name || properties.assemblyName || 'Unnamed Assembly',
          domain: this.inferDomain(properties),
          itemIds: this.parseElementIds(properties.elementIds || properties.elements || []),
          assemblyColor: properties.color || properties.assemblyColor || '#6a6e79',
          fabDataAssembly: {
            ready: properties.ready !== undefined ? properties.ready : false,
            assemblyStatus: properties.status || properties.assemblyStatus || 'None',
          },
          workPackageId: properties.workPackageId,
          createdBy: properties.createdBy,
          createdDate: properties.createdDate ? new Date(properties.createdDate) : undefined,
        };

        assemblies.push(assembly);
      } catch (error) {
        console.warn('⚠️ Failed to parse property set as assembly:', error, pset);
      }
    }

    return assemblies;
  }

  /**
   * Parse element IDs from various formats
   */
  private parseElementIds(elements: any): string[] {
    if (Array.isArray(elements)) {
      return elements.map((el: any) => {
        if (typeof el === 'string') return el;
        return el.id || el.elementId || el.externalId || String(el);
      });
    }
    if (typeof elements === 'string') {
      // Might be comma-separated or JSON
      try {
        const parsed = JSON.parse(elements);
        return Array.isArray(parsed) ? parsed : [elements];
      } catch {
        return elements.split(',').map((s: string) => s.trim()).filter(Boolean);
      }
    }
    return [];
  }
}

