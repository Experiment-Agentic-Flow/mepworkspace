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
    console.log('🔌 [ViewerIntegration] setViewerInstance called:', {
      viewer: !!viewer,
      viewerType: viewer?.constructor?.name || 'unknown',
      modelId,
      hasGetModels: typeof viewer?.getModels === 'function'
    });
    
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
   * Highlight elements in the viewer by manually changing their material colors
   */
  async highlightElements(elementIds: string[], color?: string): Promise<void> {
    const viewer = this.viewerInstance();
    
    console.log('🔍 [ViewerIntegration] highlightElements called:', {
      elementIds,
      color,
      hasViewer: !!viewer,
      viewerType: viewer?.constructor?.name || 'none'
    });
    
    if (!viewer) {
      console.warn('⚠️ [ViewerIntegration] No viewer instance - cannot highlight');
      return;
    }

    try {
      const highlightColor = color || '#ffaa00'; // Default highlight color
      
      // Get all models in the viewer
      const models = viewer.getModels();
      console.log(`📦 Found ${models.length} models in viewer`);
      
      if (!models || models.length === 0) {
        console.warn('⚠️ No models loaded in viewer');
        return;
      }
      
      // For each model, try to find and highlight the entities
      for (const model of models) {
        if (!model || !model.root) {
          console.warn('⚠️ Model or model.root is undefined');
          continue;
        }
        
        console.log(`🔍 Searching model for entities matching: ${elementIds.join(', ')}`);
        
        // TODO: This is where we need to traverse the model's scene graph
        // and find entities by their IDs (elementIds are like "revit-805")
        // Then change their materials to create a highlight effect.
        // 
        // This requires understanding the web3d model structure.
        // For now, we'll log that we need to implement this.
        console.warn('⚠️ Manual highlighting not yet implemented');
        console.warn('   Need to traverse model.root scene graph to find entities');
        console.warn('   Then apply material changes to highlight them');
      }

      console.log(`✨ Attempted to highlight ${elementIds.length} elements`);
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
   * Load assemblies from the model using C2F-style property set querying
   * This queries the viewer for property sets containing assembly information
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

      // C2F-style property set querying
      // Try multiple methods to get property sets from the viewer
      let propertySets: any[] = [];

      // Method 1: Direct getPropertySets call
      if (viewer.getPropertySets && typeof viewer.getPropertySets === 'function') {
        try {
          propertySets = await viewer.getPropertySets(modelId);
          console.log(`📦 getPropertySets returned ${propertySets?.length || 0} property sets`);
        } catch (e) {
          console.log('📦 getPropertySets failed, trying alternatives:', e);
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
          console.log(`📦 queryPropertySets returned ${propertySets?.length || 0} property sets`);
        } catch (e) {
          console.log('📦 queryPropertySets failed, trying alternatives:', e);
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
            console.log(`📦 Filtered ${propertySets.length} assembly property sets from ${allPropertySets.length} total`);
          }
        } catch (e) {
          console.log('📦 queryPropertySets (all) failed:', e);
        }
      }

      // Method 4: Try accessing model's property sets directly
      if ((!propertySets || propertySets.length === 0) && (model as any).propertySets) {
        propertySets = (model as any).propertySets;
        console.log(`📦 Found ${propertySets.length} property sets on model object`);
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
            console.log(`📦 Collected ${propertySets.length} assembly property sets from objects`);
          }
        } catch (e) {
          console.log('📦 getObjects approach failed:', e);
        }
      }

      // Parse property sets into assemblies
      const assemblies = this.parseAssembliesFromPropertySets(propertySets, modelId);

      console.log(`📦 Loaded ${assemblies.length} assemblies from model ${modelId}`);
      return assemblies;
    } catch (error) {
      console.warn('⚠️ Error loading assemblies from model:', error);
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

    console.log(`📦 Found ${assemblyPropertySets.length} assembly property sets out of ${propertySets.length} total`);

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
        console.warn('⚠️ Failed to parse property set as assembly:', error, pset);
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
      console.log('📦 No viewer instance available for loading work packages');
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

      console.log(`📦 Loaded ${workPackages.length} work packages from model ${modelId}`);
      return workPackages;
    } catch (error) {
      console.warn('⚠️ Error loading work packages from model:', error);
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

    console.log(`📦 Found ${wpPropertySets.length} work package property sets out of ${propertySets.length} total`);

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
        console.warn('⚠️ Failed to parse property set as work package:', error, pset);
      }
    }

    return workPackages;
  }
}

