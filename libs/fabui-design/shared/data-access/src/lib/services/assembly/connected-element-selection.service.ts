/**
 * Connected Element Selection Service
 *
 * Manages incremental "grow selection" feature for connected MEP elements.
 * Uses a domain-aware tiered detection system to find connected elements:
 * 
 * - Tier 0: System Name matching (PIPES ONLY) - identifies specific pipe run
 * - Tier 1: Explicit Connection ID lookup
 * - Tier 2: Connection Point proximity
 * - Tier 4: System Template + Category + Spatial proximity
 * - Tier 3: Bounding Box adjacency (fallback)
 * 
 * Domain-specific behavior:
 * - Electrical: Uses relaxed tolerances (1500mm), trusts entity ID proximity
 * - Pipes: Uses strict tolerances (100mm), prioritizes System Name matching
 */

import { Injectable, inject, signal, computed } from '@angular/core';
import { DomainType } from '../../models/assembly.model';
import { BoundaryType, BranchMode, ChainValidationResult, SuspiciousJoint, ModelQualityMetrics } from '../../models/connected-selection-config.model';
import { XYZ } from '../../util/geometry';
import { ViewerIntegrationService } from './viewer-integration.service';
import { ConnectedSelectionConfigService, DetectedDomain } from './connected-selection-config.service';

/**
 * Parsed connection information from element properties
 */
interface ParsedConnection {
  index: number;
  point: XYZ | null;
  direction: XYZ | null;
  size: number | null;
  connectedId: string | null;
}

/**
 * Bounding box type
 */
interface BoundingBox {
  min: { x: number; y: number; z: number };
  max: { x: number; y: number; z: number };
}

/**
 * Result of a grow selection operation
 */
export interface GrowSelectionResult {
  success: boolean;
  addedElements: string[];
  totalSelected: number;
  message: string;
  tier?: number; // Which tier found the element (1, 2, 3, or 4)
  boundaryReached?: BoundaryType; // If selection stopped due to a boundary
  action?: 'grow' | 'shrink'; // Whether we grew or shrank (bidirectional mode)
  removedElements?: string[]; // Elements removed during shrink (bidirectional mode)
  validation?: ChainValidationResult; // Chain validation result (always computed after grow)
}

/**
 * Result of boundary detection
 */
export interface BoundaryDetectionResult {
  isBoundary: boolean;
  type: BoundaryType;
  reason?: string;
}

/**
 * Statistics about the connectivity index
 */
export interface IndexStats {
  totalEntities: number;
  withConnections: number;
  withBoundingBoxes: number;
  withSystemTemplate: number;
  uniqueSystems: number;
  withFabricationService: number;
  withConnectorTypes: number;
  withSizes: number;
  withGroupNumber: number;
  uniqueGroupNumbers: number;
  fittingsCount: number; // Elements identified as fittings (Transition, Elbow, etc.)
  withConnectorEndpoints: number; // Elements with connector endpoint size data (for deterministic matching)
  buildTimeMs: number;
}

/**
 * Shipping constraints for cube-constrained selection
 * Defines maximum dimensions for an assembly to fit shipping requirements
 */
export interface ShippingConstraints {
  maxLength: number;  // mm (longest dimension)
  maxWidth: number;   // mm
  maxHeight: number;  // mm
}

/**
 * NOTE: Model coordinates vary by source - could be mm, inches, feet, or internal units.
 * These constraints are calibrated for typical Revit/BIM models.
 * 
 * The values below are in MODEL UNITS - adjust based on your model's coordinate system.
 */

/**
 * Small spool constraints (typical prefab spool)
 * ~10ft x 4ft x 4ft
 */
export const SMALL_SPOOL_CONSTRAINTS: ShippingConstraints = {
  maxLength: 3000,   // ~10ft in typical model units
  maxWidth: 1200,    // ~4ft
  maxHeight: 1200,   // ~4ft
};

/**
 * Medium spool constraints (larger prefab spool)
 * ~20ft x 6ft x 6ft
 */
export const MEDIUM_SPOOL_CONSTRAINTS: ShippingConstraints = {
  maxLength: 6000,   // ~20ft
  maxWidth: 1800,    // ~6ft
  maxHeight: 1800,   // ~6ft
};

/**
 * Full trailer constraints (semi-trailer)
 * 53ft x 8ft x 9ft
 */
export const TRAILER_CONSTRAINTS: ShippingConstraints = {
  maxLength: 16000,  // ~53ft
  maxWidth: 2500,    // ~8ft
  maxHeight: 2700,   // ~9ft
};

/**
 * Default constraints for 'G' key - using small spool for practical testing
 */
export const DEFAULT_SHIPPING_CONSTRAINTS = SMALL_SPOOL_CONSTRAINTS;

/**
 * Result of a constrained selection operation
 */
export interface ConstrainedSelectionResult extends GrowSelectionResult {
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
  maxSizeReached: boolean;
}

@Injectable({ providedIn: 'root' })
export class ConnectedElementSelectionService {
  private viewerIntegration = inject(ViewerIntegrationService);
  private configService = inject(ConnectedSelectionConfigService);

  // ============================================
  // PUBLIC SIGNALS (Reactive State)
  // ============================================

  /** Current selection chain (ordered list of element IDs) */
  private readonly _selectionChain = signal<string[]>([]);
  readonly selectionChain = this._selectionChain.asReadonly();

  /** Whether the connectivity index is currently being built */
  private readonly _isIndexBuilding = signal<boolean>(false);
  readonly isIndexBuilding = this._isIndexBuilding.asReadonly();

  /** Statistics about the current index */
  private readonly _indexStats = signal<IndexStats | null>(null);
  readonly indexStats = this._indexStats.asReadonly();

  /** Model quality metrics - calculated after index build */
  private readonly _modelQuality = signal<ModelQualityMetrics | null>(null);
  readonly modelQuality = this._modelQuality.asReadonly();

  /** Computed: whether the index is ready (model loaded and indexed) */
  readonly isIndexReady = computed(() => this._indexStats() !== null);

  /** Computed: number of elements in chain */
  readonly chainLength = computed(() => this._selectionChain().length);

  /**
   * Check if any models are currently loaded in the viewer (regardless of index state)
   */
  hasLoadedModels(): boolean {
    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) return false;
    const models = viewer.getModels?.() || [];
    return models.some((m: any) => {
      const id = m.modelId || m.id;
      return id && !id.includes('markup');
    });
  }

  /**
   * Build the connectivity index for the currently loaded model.
   * Useful for triggering index build before using R/T selection.
   * @returns Promise that resolves when index is built
   */
  async buildIndexForCurrentModel(): Promise<boolean> {
    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) {
      console.log('[ConnectedSelection] No viewer available for index build');
      return false;
    }
    
    const models = viewer.getModels?.() || [];
    const model = models.find((m: any) => {
      const id = m.modelId || m.id;
      return id && !id.includes('markup');
    });
    
    if (!model) {
      console.log('[ConnectedSelection] No model available for index build');
      return false;
    }
    
    const modelId = model.modelId || model.id;
    
    // Skip if already built for this model
    if (this.indexBuilt && this.indexModelId === modelId) {
      console.log('[ConnectedSelection] Index already built for current model');
      return true;
    }
    
    console.log(`[ConnectedSelection] Building index on demand for model: ${modelId}`);
    await this.buildIndex(model, modelId);
    return true;
  }

  // ============================================
  // BIDIRECTIONAL MODE TRACKING
  // Only used when selectionMode.mode === 'bidirectional'
  // ============================================

  /** Original selection before any grow/shrink operations (bidirectional mode) */
  private readonly _originalSelection = signal<string[]>([]);
  readonly originalSelection = this._originalSelection.asReadonly();

  /** Elements added in the forward direction (R key) - in order of addition */
  private readonly _forwardElements = signal<string[]>([]);
  readonly forwardElements = this._forwardElements.asReadonly();

  /** Elements added in the backward direction (T key) - in order of addition */
  private readonly _backwardElements = signal<string[]>([]);
  readonly backwardElements = this._backwardElements.asReadonly();

  /** Computed: number of elements added forward */
  readonly forwardCount = computed(() => this._forwardElements().length);

  /** Computed: number of elements added backward */
  readonly backwardCount = computed(() => this._backwardElements().length);

  // ============================================
  // CONNECTIVITY INDEX (Cached on first use)
  // ============================================

  // Cache for element properties to avoid repeated API calls
  private propertyCache = new Map<string, any[] | null>(); // entityKey -> propertySets
  private uniqueIdToEntityId = new Map<string, number>(); // Element Unique ID -> entityId
  private entityIdToUniqueId = new Map<number, string>(); // entityId -> Element Unique ID
  private connectionGraph = new Map<number, string[]>(); // entityId -> connected unique IDs
  private parsedConnectionsCache = new Map<number, ParsedConnection[]>(); // entityId -> parsed connections
  private domainCache = new Map<number, DomainType>(); // entityId -> domain
  private indexBuilt = false;
  private indexBuildPromise: Promise<void> | null = null;
  private validEntityIds = new Set<number>(); // Track which entity IDs actually exist
  private indexModelId = ''; // Track which model the index was built for
  private boundingBoxCache = new Map<number, BoundingBox>(); // entityId -> bounding box
  private categoryCache = new Map<number, string>(); // entityId -> category (e.g., "Conduits", "Pipes")
  // Tier 4 caches: System Template and Service Type for elements without explicit connections
  private systemTemplateCache = new Map<number, string>(); // entityId -> System Template GUID
  private serviceTypeCache = new Map<number, string>(); // entityId -> Service Type (e.g., "MC CABLE")
  private systemTemplateToEntities = new Map<string, Set<number>>(); // System Template GUID -> Set of entityIds
  // Tier 0 cache: System Name for pipes (identifies specific run, e.g., "V 138")
  private systemNameCache = new Map<number, string>(); // entityId -> System Name (e.g., "V 138")
  private systemNameToEntities = new Map<string, Set<number>>(); // System Name -> Set of entityIds
  // Boundary detection caches
  private typeNameCache = new Map<number, string>(); // entityId -> Type Name (e.g., "Gate Valve")
  private familyNameCache = new Map<number, string>(); // entityId -> Family Name
  private sizeCache = new Map<number, number>(); // entityId -> Size/Diameter in mm
  // Fabrication-specific caches (for models from C2F/fabrication tools)
  private fabricationServiceCache = new Map<number, string>(); // entityId -> Fabrication Service
  private connectorTypeCache = new Map<number, string[]>(); // entityId -> connector types (e.g., ["S+S", "TDF"])
  private groupNumberCache = new Map<number, string>(); // entityId -> Group Number (e.g., "050-D3-SAN") - C2F work package
  private groupNumberToEntities = new Map<string, Set<number>>(); // Group Number -> Set of entityIds
  // Spool Tag caches: for detecting pre-existing spools/assemblies from SysQue or C2F models
  private spoolTagCache = new Map<number, string>(); // entityId -> Spool Tag
  private spoolTagToEntities = new Map<string, Set<number>>(); // Spool Tag -> Set of entityIds
  private spoolIndexModelId = ''; // Tracks which model the spool caches were built for
  // Track which bounding boxes are computed (vs from API) - computed boxes have fake X/Y positions
  private computedBoundingBoxes = new Set<number>(); // entityIds with computed (unreliable) bounding boxes
  // eM_Origin coordinates (REAL X/Y/Z position from fabrication data)
  // This is the actual spatial position when computed bboxes have fake X/Y
  private emOriginCache = new Map<number, { x: number; y: number; z: number }>(); // entityId -> eM_Origin coordinates
  // Track whether each element is a fitting (Transition, Elbow, Tee, etc.)
  // CRITICAL: For MEP Fabrication Ductwork, all elements have same category but different Family Names
  // Uses eM_Fitting property (1=fitting, 0=straight) or Family Name detection
  private fittingCache = new Map<number, boolean>(); // entityId -> true if fitting
  // CONNECTOR ENDPOINT MATCHING: Store connector sizes at each end of the element
  // This enables deterministic matching: a 12"x20" connector connects to a 12"x20" connector
  // Format: { c1: "12x20", c2: "12x20" } for straights, { c1: "12x20", c2: "10x20" } for transitions
  private connectorEndpointsCache = new Map<number, { c1: string; c2: string }>(); // entityId -> connector endpoint sizes
  // ELEMENT LENGTH: Store centerline length in mm for endpoint gap calculation
  // Used to calculate actual gap between element endpoints (not just origin distance)
  // Connected elements should have gap ≈ 0, parallel runs have large gaps
  private lengthCache = new Map<number, number>(); // entityId -> length in mm
  // Track if model is IFC-style (has OrientedBoundingBox data) - requires larger tolerances
  private isIfcModel = false;
  // Elevation data cache for IFC/Revit models - enables elevation-based adjacency matching
  private elevationCache = new Map<number, { bottom: number; top: number; middle: number } | null>();
  // Track if model has elevation data (IFC/Revit models with Constraints property set)
  private hasElevationData = false;

  // ============================================
  // PUBLIC METHODS
  // ============================================

  /**
   * Grow (or shrink) the current selection based on the configured selection mode.
   * Dispatches to either independent mode or bidirectional mode.
   * 
   * @param direction 'forward' (R key) or 'backward' (T key)
   * @param currentSelection Current selection from the viewer
   */
  async growSelection(
    direction: 'forward' | 'backward',
    currentSelection: string[]
  ): Promise<GrowSelectionResult> {
    const mode = this.configService.selectionMode().mode;
    
    if (mode === 'bidirectional') {
      return this.growSelectionBidirectional(direction, currentSelection);
    } else {
      return this.growSelectionIndependent(direction, currentSelection);
    }
  }

  /**
   * Independent mode: R grows forward, T grows backward (both work independently)
   */
  private async growSelectionIndependent(
    direction: 'forward' | 'backward',
    currentSelection: string[]
  ): Promise<GrowSelectionResult> {
    // #region agent log
    // H1-H5: Log selection start
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'connected-element-selection.service.ts:growSelection',message:'Selection: Start growSelection',data:{direction,selectionCount:currentSelection.length,firstElement:currentSelection[0]},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H1,H2,H3,H4,H5'})}).catch(()=>{});
    // #endregion
    
    if (currentSelection.length === 0) {
      console.log('[ConnectedSelection] No elements selected');
      return {
        success: false,
        addedElements: [],
        totalSelected: 0,
        message: 'No elements selected',
        action: 'grow',
      };
    }

    // Sync chain with current selection if needed
    const wasReset = this.syncChainWithSelection(currentSelection);

    const chain = this._selectionChain();
    console.log(`[ConnectedSelection] [Independent] Growing ${direction} from ${chain.length} elements`);
    console.log(`[ConnectedSelection] Chain: [${chain.map(id => id.split('-')[1]).join(' → ')}]`);

    try {
      // CRITICAL: Ensure index is built BEFORE auto-detection
      // getNextConnectedElements builds the index, but we need it built first
      // to get proper quality metrics for auto-detection
      const viewer = this.viewerIntegration.getViewerInstance();
      if (viewer && currentSelection.length > 0) {
        const parsed = this.parseElementId(currentSelection[0]);
        if (parsed) {
          const models = viewer.getModels?.() || [];
          const model = models.find((m: any) => {
            const id = m.modelId || m.id;
            return id && !id.includes('markup');
          });
          
          if (model && (!this.indexBuilt || this.indexModelId !== parsed.modelId)) {
            console.log('[ConnectedSelection] Building index before auto-detection...');
            await this.buildIndex(model, parsed.modelId);
          }
        }
      }
      
      // Now apply pending auto-config if any (after index is built)
      const pendingAutoConfigElement = this._pendingAutoConfig();
      if (pendingAutoConfigElement) {
        console.log(`[ConnectedSelection] Applying pending auto-config for ${pendingAutoConfigElement.split('-')[1]} (index now ready)`);
        this.detectAndApplyAutoConfig(pendingAutoConfigElement);
        this._pendingAutoConfig.set(null);
      }
      
      // Find the next connected element
      const result = await this.getNextConnectedElements(chain, direction);

      if (result.elements.length === 0) {
        console.log(`[ConnectedSelection] No more elements to add in ${direction} direction`);
        return {
          success: false,
          addedElements: [],
          totalSelected: chain.length,
          message: `End of run (${direction})`,
          action: 'grow',
        };
      }

      // Add new elements to the appropriate end of the chain
      const newChain = [...chain];
      if (direction === 'forward') {
        newChain.push(...result.elements);
      } else {
        newChain.unshift(...result.elements);
      }

      // Update the signal
      this._selectionChain.set(newChain);

      console.log(`[ConnectedSelection] Added ${result.elements.length} element(s), total: ${newChain.length}`);

      // Always validate the chain after growing - this ensures geometric analysis affects all selections
      const validation = this.validateSelectionChain();
      if (validation.overallConfidence < 100) {
        console.log(
          `[ConnectedSelection] Chain validation: ${validation.overallConfidence}% confidence, ` +
          `${validation.suspiciousJoints.length} warnings`
        );
        if (validation.recommendations.length > 0) {
          console.log(`[ConnectedSelection] Recommendations: ${validation.recommendations.join('; ')}`);
        }
      }

      return {
        success: true,
        addedElements: result.elements,
        totalSelected: newChain.length,
        message: `+${result.elements.length} element (${newChain.length} total)`,
        tier: result.tier,
        action: 'grow',
        validation,
      };
    } catch (error) {
      console.error('[ConnectedSelection] Error growing selection:', error);
      return {
        success: false,
        addedElements: [],
        totalSelected: chain.length,
        message: 'Error finding connected elements',
        action: 'grow',
      };
    }
  }

  /**
   * Bidirectional mode: R and T are opposites.
   * Pressing the opposite key shrinks first before growing in the new direction.
   * 
   * Example:
   *   Original: [A]
   *   Press R → [A, B]     (grow forward)
   *   Press T → [A]        (SHRINK forward first)
   *   Press T → [Z, A]     (NOW grow backward)
   */
  private async growSelectionBidirectional(
    direction: 'forward' | 'backward',
    currentSelection: string[]
  ): Promise<GrowSelectionResult> {
    if (currentSelection.length === 0) {
      console.log('[ConnectedSelection] No elements selected');
      return {
        success: false,
        addedElements: [],
        totalSelected: 0,
        message: 'No elements selected',
        action: 'grow',
      };
    }

    // Sync chain with current selection if needed
    this.syncChainWithSelection(currentSelection);

    const forwardEls = this._forwardElements();
    const backwardEls = this._backwardElements();
    const original = this._originalSelection();

    console.log(`[ConnectedSelection] [Bidirectional] ${direction}: forward=${forwardEls.length}, backward=${backwardEls.length}, original=${original.length}`);

    // Determine if we need to shrink the opposite direction first
    if (direction === 'forward' && backwardEls.length > 0) {
      // User pressed R but we have backward elements - SHRINK backward first
      return this.shrinkDirection('backward');
    } else if (direction === 'backward' && forwardEls.length > 0) {
      // User pressed T but we have forward elements - SHRINK forward first
      return this.shrinkDirection('forward');
    } else {
      // No opposite elements to shrink - GROW in requested direction
      return this.growDirectionBidirectional(direction);
    }
  }

  /**
   * Shrink selection by removing the last element added in the specified direction
   */
  private shrinkDirection(directionToShrink: 'forward' | 'backward'): GrowSelectionResult {
    const forwardEls = [...this._forwardElements()];
    const backwardEls = [...this._backwardElements()];
    const original = this._originalSelection();
    let removedElement: string | undefined;

    if (directionToShrink === 'forward' && forwardEls.length > 0) {
      removedElement = forwardEls.pop();
      this._forwardElements.set(forwardEls);
      console.log(`[ConnectedSelection] SHRINK: Removed forward element, ${forwardEls.length} forward remaining`);
    } else if (directionToShrink === 'backward' && backwardEls.length > 0) {
      removedElement = backwardEls.pop();
      this._backwardElements.set(backwardEls);
      console.log(`[ConnectedSelection] SHRINK: Removed backward element, ${backwardEls.length} backward remaining`);
    }

    if (!removedElement) {
      return {
        success: false,
        addedElements: [],
        totalSelected: this._selectionChain().length,
        message: 'Nothing to shrink',
        action: 'shrink',
      };
    }

    // Rebuild chain: backward (reversed) + original + forward
    const newChain = [...backwardEls].reverse().concat(original, forwardEls);
    this._selectionChain.set(newChain);

    console.log(`[ConnectedSelection] SHRINK result: chain now has ${newChain.length} elements`);

    const atOriginal = forwardEls.length === 0 && backwardEls.length === 0;
    const message = atOriginal
      ? `Back to original (${newChain.length})`
      : `-1 element (${newChain.length} total)`;

    return {
      success: true,
      addedElements: [],
      removedElements: [removedElement],
      totalSelected: newChain.length,
      message,
      action: 'shrink',
    };
  }

  /**
   * Grow selection in bidirectional mode by adding the next connected element
   */
  private async growDirectionBidirectional(direction: 'forward' | 'backward'): Promise<GrowSelectionResult> {
    const chain = this._selectionChain();
    console.log(`[ConnectedSelection] GROW ${direction} from ${chain.length} elements`);

    try {
      // CRITICAL: Ensure index is built BEFORE auto-detection (same as growSelectionIndependent)
      const viewer = this.viewerIntegration.getViewerInstance();
      if (viewer && chain.length > 0) {
        const parsed = this.parseElementId(chain[0]);
        if (parsed) {
          const models = viewer.getModels?.() || [];
          const model = models.find((m: any) => {
            const id = m.modelId || m.id;
            return id && !id.includes('markup');
          });
          
          if (model && (!this.indexBuilt || this.indexModelId !== parsed.modelId)) {
            console.log('[ConnectedSelection] Building index before auto-detection (bidirectional)...');
            await this.buildIndex(model, parsed.modelId);
          }
        }
      }
      
      // Now apply pending auto-config if any (after index is built)
      const pendingAutoConfigElement = this._pendingAutoConfig();
      if (pendingAutoConfigElement) {
        console.log(`[ConnectedSelection] Applying pending auto-config for ${pendingAutoConfigElement.split('-')[1]} (index now ready, bidirectional)`);
        this.detectAndApplyAutoConfig(pendingAutoConfigElement);
        this._pendingAutoConfig.set(null);
      }
      
      const result = await this.getNextConnectedElements(chain, direction);

      if (result.elements.length === 0) {
        console.log(`[ConnectedSelection] No more elements to add in ${direction} direction`);
        return {
          success: false,
          addedElements: [],
          totalSelected: chain.length,
          message: `End of run (${direction})`,
          action: 'grow',
        };
      }

      // Add to appropriate tracking array
      const forwardEls = [...this._forwardElements()];
      const backwardEls = [...this._backwardElements()];
      const original = this._originalSelection();

      if (direction === 'forward') {
        forwardEls.push(...result.elements);
        this._forwardElements.set(forwardEls);
      } else {
        backwardEls.push(...result.elements);
        this._backwardElements.set(backwardEls);
      }

      // Rebuild chain: backward (reversed) + original + forward
      const newChain = [...backwardEls].reverse().concat(original, forwardEls);
      this._selectionChain.set(newChain);

      console.log(`[ConnectedSelection] GROW result: added ${result.elements.length} ${direction}, total ${newChain.length}`);

      // Always validate the chain after growing - this ensures geometric analysis affects all selections
      const validation = this.validateSelectionChain();
      if (validation.overallConfidence < 100) {
        console.log(
          `[ConnectedSelection] Chain validation: ${validation.overallConfidence}% confidence, ` +
          `${validation.suspiciousJoints.length} warnings`
        );
      }

      return {
        success: true,
        addedElements: result.elements,
        totalSelected: newChain.length,
        message: `+${result.elements.length} ${direction} (${newChain.length} total)`,
        tier: result.tier,
        action: 'grow',
        validation,
      };
    } catch (error) {
      console.error('[ConnectedSelection] Error growing selection:', error);
      return {
        success: false,
        addedElements: [],
        totalSelected: chain.length,
        message: 'Error finding connected elements',
        action: 'grow',
      };
    }
  }

  // Track if auto-config needs to be applied after index build
  private _pendingAutoConfig = signal<string | null>(null);
  
  /**
   * Sync the selection chain with the current viewer selection
   * Resets the chain (and bidirectional tracking) if selection changed externally
   * Sets pending auto-config flag if in auto mode (will be applied after index is built)
   * 
   * @returns true if the chain was reset (new selection origin)
   */
  syncChainWithSelection(currentSelection: string[]): boolean {
    const chain = this._selectionChain();
    const selectedSet = new Set(currentSelection);
    const chainsMatch =
      chain.length === currentSelection.length &&
      chain.every(id => selectedSet.has(id));

    if (!chainsMatch) {
      // Reset chain - user made a new selection or selection changed externally
      this._selectionChain.set([...currentSelection]);
      // Reset bidirectional tracking - this is now the new "original" selection
      this._originalSelection.set([...currentSelection]);
      this._forwardElements.set([]);
      this._backwardElements.set([]);
      console.log(`[ConnectedSelection] Reset selection chain with ${currentSelection.length} elements (new origin)`);

      // Mark auto-config as pending if in auto mode
      // NOTE: We don't call detectAndApplyAutoConfig here because the index may not be built yet
      // The actual auto-detection will happen in growSelectionIndependent after the index is built
      if (this.configService.isAutoMode() && currentSelection.length > 0) {
        this._pendingAutoConfig.set(currentSelection[0]);
        console.log(`[ConnectedSelection] Pending auto-config for element ${currentSelection[0].split('-')[1]}`);
      }
      
      return true; // Chain was reset
    }
    
    return false; // Chain unchanged
  }

  /**
   * Detect element domain from the first selected element and apply appropriate config
   * This makes selection "smart" - adapting to the 3D selection rather than requiring
   * manual preset selection in the UI
   * 
   * Now also considers data quality and model source for optimized defaults
   */
  private detectAndApplyAutoConfig(elementId: string): void {
    const parsed = this.parseElementId(elementId);
    if (!parsed) {
      console.log(`[ConnectedSelection] Could not parse element ID for auto-detection: ${elementId}`);
      return;
    }

    const entityId = parsed.entityId;
    
    // Get domain and category from caches
    const domain = this.domainCache.get(entityId);
    const category = this.categoryCache.get(entityId);
    
    console.log(`[ConnectedSelection] Auto-detecting from element ${entityId}: domain=${domain}, category=${category}`);

    // Map DomainType to DetectedDomain
    let detectedDomain: DetectedDomain = 'unknown';
    
    // First try domain
    if (domain) {
      switch (domain) {
        case DomainType.Pipe:
          detectedDomain = 'pipe';
          break;
        case DomainType.Duct:
          detectedDomain = 'duct';
          break;
        case DomainType.Electrical:
          detectedDomain = 'electrical';
          break;
      }
    }
    
    // If domain is unknown, try to infer from category
    if (detectedDomain === 'unknown' && category) {
      const lowerCategory = category.toLowerCase();
      if (lowerCategory.includes('pipe') || lowerCategory.includes('plumbing') || 
          lowerCategory.includes('sanitary') || lowerCategory.includes('mechanical')) {
        detectedDomain = 'pipe';
      } else if (lowerCategory.includes('duct') || lowerCategory.includes('hvac') ||
                 lowerCategory.includes('air terminal')) {
        detectedDomain = 'duct';
      } else if (lowerCategory.includes('conduit') || lowerCategory.includes('electrical') ||
                 lowerCategory.includes('cable') || lowerCategory.includes('wire')) {
        detectedDomain = 'electrical';
      }
    }

    // Get model quality metrics for enhanced auto-detection
    const quality = this._modelQuality();
    
    if (quality) {
      // Use enhanced auto-detection with quality metrics
      console.log(
        `[ConnectedSelection] Using enhanced auto-detection: ` +
        `quality=${quality.qualityTier}, source=${quality.modelSource}, fabrication=${quality.hasFabricationData}`
      );
      
      this.configService.applyAutoDetectedSettingsWithQuality(
        detectedDomain,
        quality.qualityTier,
        quality.modelSource,
        quality.hasFabricationData,
        category || undefined
      );
    } else {
      // Fallback to basic auto-detection if quality metrics not available
      console.log(`[ConnectedSelection] Quality metrics not available, using basic auto-detection`);
      this.configService.applyAutoDetectedSettings(detectedDomain, category || undefined);
    }
  }

  /**
   * Get the current selection chain
   */
  getChain(): string[] {
    return [...this._selectionChain()];
  }

  // ============================================
  // HOVER PREVIEW MODE
  // ============================================

  /** Signal for preview chain (what selection WOULD look like if confirmed) */
  private readonly _previewChain = signal<string[]>([]);
  readonly previewChain = this._previewChain.asReadonly();

  /** Signal indicating if preview mode is active */
  private readonly _isPreviewMode = signal<boolean>(false);
  readonly isPreviewMode = this._isPreviewMode.asReadonly();

  /** Element that is being hovered (starting point for preview) */
  private readonly _hoveredElement = signal<string | null>(null);
  readonly hoveredElement = this._hoveredElement.asReadonly();

  /**
   * Enter hover preview mode.
   * While active, hovering over elements will calculate preview chains.
   */
  enterPreviewMode(): void {
    console.log('[ConnectedSelection] Entering hover preview mode');
    this._isPreviewMode.set(true);
  }

  /**
   * Pre-build the connectivity index for the current model.
   * Call this before entering preview mode to ensure fast preview calculations.
   * Returns true if index was built successfully, false otherwise.
   */
  async ensureIndexBuilt(): Promise<boolean> {
    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) {
      console.log('[ConnectedSelection] Cannot build index - no viewer');
      return false;
    }

    const models = viewer.getModels?.() || [];
    const model = models.find((m: any) => {
      const id = m.modelId || m.id;
      return id && !id.includes('markup');
    });

    if (!model) {
      console.log('[ConnectedSelection] Cannot build index - no model found');
      return false;
    }

    const modelId = model.modelId || model.id;
    
    // Check if already built
    if (this.indexBuilt && this.indexModelId === modelId) {
      console.log('[ConnectedSelection] Index already built for current model');
      return true;
    }

    // Build the index
    console.log('[ConnectedSelection] Pre-building connectivity index...');
    try {
      await this.buildIndex(model, modelId);
      return this.indexBuilt;
    } catch (error) {
      console.error('[ConnectedSelection] Error building index:', error);
      return false;
    }
  }

  /**
   * Exit hover preview mode and clear preview.
   */
  exitPreviewMode(): void {
    console.log('[ConnectedSelection] Exiting hover preview mode');
    this._isPreviewMode.set(false);
    this._previewChain.set([]);
    this._hoveredElement.set(null);
  }

  /**
   * Calculate what the selection chain WOULD look like if we selected from
   * the current selection to the hovered element.
   * 
   * This method doesn't modify the actual selection - it just returns a preview.
   * 
   * @param currentSelection Current selected elements
   * @param hoveredElementId The element being hovered over
   * @returns The preview chain (what selection would look like if confirmed)
   */
  async calculatePreviewChain(
    currentSelection: string[],
    hoveredElementId: string
  ): Promise<string[]> {
    if (!hoveredElementId) {
      this._previewChain.set([]);
      this._hoveredElement.set(null);
      return [];
    }

    // Don't recalculate if hovering over same element
    if (this._hoveredElement() === hoveredElementId) {
      return this._previewChain();
    }

    this._hoveredElement.set(hoveredElementId);

    // If no current selection, the preview is just the hovered element
    if (currentSelection.length === 0) {
      const preview = [hoveredElementId];
      this._previewChain.set(preview);
      return preview;
    }

    // If hovered element is already in selection, just show current selection
    if (currentSelection.includes(hoveredElementId)) {
      this._previewChain.set([...currentSelection]);
      return [...currentSelection];
    }

    console.log(`[ConnectedSelection] Calculating preview chain to ${hoveredElementId.split('-')[1]}`);

    try {
      // Use the same tiered detection logic as R/T grow selection (getNextConnectedElements)
      // by going through calculatePathToElement which uses the full tiered system
      const pathResult = await this.calculatePathToElement(currentSelection, hoveredElementId);

      if (pathResult.length > 0) {
        // Path found - preview is current selection + path
        const preview = [...new Set([...currentSelection, ...pathResult])];
        this._previewChain.set(preview);
        console.log(`[ConnectedSelection] Preview chain: ${preview.length} elements (path found via tiered detection)`);
        return preview;
      }

      // No path found through tiered detection
      // This means the element is truly not connected to the current selection
      console.log(`[ConnectedSelection] No path found to target element - not connected`);
      const preview = [...currentSelection];
      this._previewChain.set(preview);
      return preview;

    } catch (error) {
      console.error('[ConnectedSelection] Error calculating preview chain:', error);
      this._previewChain.set([...currentSelection]);
      return [...currentSelection];
    }
  }

  /**
   * Check if an element is connected to any element in the chain.
   */
  private async isElementConnectedToChain(
    chain: string[],
    targetElementId: string
  ): Promise<boolean> {
    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) return false;

    // Parse target element
    const targetParsed = this.parseElementId(targetElementId);
    if (!targetParsed) return false;

    // Build index if needed
    const models = viewer.getModels?.() || [];
    const model = models.find((m: any) => {
      const id = m.modelId || m.id;
      return id && !id.includes('markup');
    });

    if (model) {
      const modelId = model.modelId || model.id;
      if (!this.indexBuilt || this.indexModelId !== modelId) {
        await this.buildIndex(model, modelId);
      }
    }

    // Get target's unique ID
    const targetUniqueId = this.entityIdToUniqueId.get(targetParsed.entityId);

    // Check each element in the chain for connection to target
    for (const chainElementId of chain) {
      const chainParsed = this.parseElementId(chainElementId);
      if (!chainParsed) continue;

      // Check Tier 1: Explicit connection graph
      const connections = this.connectionGraph.get(chainParsed.entityId) || [];
      if (targetUniqueId && connections.includes(targetUniqueId)) {
        return true;
      }

      // Check Tier 2/3: Spatial proximity (using bounding boxes)
      const chainBBox = this.boundingBoxCache.get(chainParsed.entityId);
      const targetBBox = this.boundingBoxCache.get(targetParsed.entityId);

      if (chainBBox && targetBBox) {
        // Check if bounding boxes are adjacent (within tolerance)
        const tolerance = 50; // Model units
        if (this.areBoundingBoxesAdjacent(chainBBox, targetBBox, tolerance)) {
          return true;
        }
      }

      // Check Tier 4: Same system template
      const chainSystemTemplate = this.systemTemplateCache.get(chainParsed.entityId);
      const targetSystemTemplate = this.systemTemplateCache.get(targetParsed.entityId);
      if (chainSystemTemplate && targetSystemTemplate && chainSystemTemplate === targetSystemTemplate) {
        // Same system - check if spatially close
        if (chainBBox && targetBBox) {
          const looseDistance = this.calculateBoundingBoxDistance(chainBBox, targetBBox);
          if (looseDistance < 100) { // Looser tolerance for same system
            return true;
          }
        }
      }
    }

    return false;
  }

  /**
   * Check if two bounding boxes are adjacent (within tolerance).
   */
  private areBoundingBoxesAdjacent(
    bbox1: { min: { x: number; y: number; z: number }; max: { x: number; y: number; z: number } },
    bbox2: { min: { x: number; y: number; z: number }; max: { x: number; y: number; z: number } },
    tolerance: number
  ): boolean {
    // Check if boxes overlap or are within tolerance on each axis
    const xOverlap = bbox1.min.x - tolerance <= bbox2.max.x && bbox1.max.x + tolerance >= bbox2.min.x;
    const yOverlap = bbox1.min.y - tolerance <= bbox2.max.y && bbox1.max.y + tolerance >= bbox2.min.y;
    const zOverlap = bbox1.min.z - tolerance <= bbox2.max.z && bbox1.max.z + tolerance >= bbox2.min.z;

    return xOverlap && yOverlap && zOverlap;
  }

  /**
   * Calculate the minimum distance between two bounding boxes.
   */
  private calculateBoundingBoxDistance(
    bbox1: { min: { x: number; y: number; z: number }; max: { x: number; y: number; z: number } },
    bbox2: { min: { x: number; y: number; z: number }; max: { x: number; y: number; z: number } }
  ): number {
    // Calculate gap on each axis
    const xGap = Math.max(0, bbox2.min.x - bbox1.max.x, bbox1.min.x - bbox2.max.x);
    const yGap = Math.max(0, bbox2.min.y - bbox1.max.y, bbox1.min.y - bbox2.max.y);
    const zGap = Math.max(0, bbox2.min.z - bbox1.max.z, bbox1.min.z - bbox2.max.z);

    return Math.sqrt(xGap * xGap + yGap * yGap + zGap * zGap);
  }

  /**
   * Calculate the path from current selection to target element.
   * Uses BFS to find the shortest path through connected elements.
   */
  private async calculatePathToElement(
    currentSelection: string[],
    targetElementId: string
  ): Promise<string[]> {
    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) return [];

    const targetParsed = this.parseElementId(targetElementId);
    if (!targetParsed) return [];

    // Get the frontier of the current selection (elements at the edges)
    const selectionSet = new Set(currentSelection);
    const visited = new Set(currentSelection);
    const queue: { elementId: string; path: string[] }[] = [];

    // Start BFS from the edges of current selection
    for (const elementId of currentSelection) {
      queue.push({ elementId, path: [] });
    }

    const maxIterations = 50; // Limit search depth
    let iterations = 0;

    while (queue.length > 0 && iterations < maxIterations) {
      iterations++;
      const { elementId, path } = queue.shift()!;

      // Get connected elements
      const parsed = this.parseElementId(elementId);
      if (!parsed) continue;

      const modelId = parsed.modelId;

      // Get next connected elements in both directions
      const forwardResult = await this.getNextConnectedElements([elementId], 'forward');
      const backwardResult = await this.getNextConnectedElements([elementId], 'backward');

      const candidates = [...forwardResult.elements, ...backwardResult.elements];

      for (const candidateId of candidates) {
        if (visited.has(candidateId)) continue;
        visited.add(candidateId);

        const newPath = [...path, candidateId];

        // Check if we reached the target
        if (candidateId === targetElementId) {
          return newPath;
        }

        // Continue searching
        queue.push({ elementId: candidateId, path: newPath });
      }
    }

    // No path found through connected elements
    console.log(`[ConnectedSelection] BFS completed after ${iterations} iterations, no connected path found to target`);
    return [];
  }

  /**
   * Apply the current preview as the actual selection.
   * Call this when user confirms (clicks) during hover preview mode.
   * 
   * @returns The applied selection chain
   */
  applyPreviewSelection(): string[] {
    const preview = this._previewChain();
    if (preview.length === 0) return [];

    console.log(`[ConnectedSelection] Applying preview selection: ${preview.length} elements`);

    // Update the selection chain to match the preview
    this._selectionChain.set([...preview]);

    // Reset bidirectional tracking since we're starting fresh
    this._originalSelection.set([...preview]);
    this._forwardElements.set([]);
    this._backwardElements.set([]);

    // Clear preview state
    this._previewChain.set([]);
    this._hoveredElement.set(null);

    return preview;
  }

  /**
   * Clear the preview chain without applying it.
   */
  clearPreview(): void {
    this._previewChain.set([]);
    this._hoveredElement.set(null);
  }

  /**
   * Clear the selection chain and bidirectional tracking
   */
  clearChain(): void {
    this._selectionChain.set([]);
    this._originalSelection.set([]);
    this._forwardElements.set([]);
    this._backwardElements.set([]);
  }

  /**
   * Select all connected elements that fit within shipping constraints
   * Automatically grows selection bidirectionally until max size is reached
   * 
   * @param currentSelection Current selection from the viewer
   * @param constraints Shipping constraints (defaults to TRAILER_CONSTRAINTS)
   * @returns Result with selection info and whether max size was reached
   */
  async selectToFitConstraints(
    currentSelection: string[],
    constraints: ShippingConstraints = DEFAULT_SHIPPING_CONSTRAINTS
  ): Promise<ConstrainedSelectionResult> {
    if (currentSelection.length === 0) {
      console.log('[ConnectedSelection] No elements selected');
      return {
        success: false,
        addedElements: [],
        totalSelected: 0,
        message: 'No elements selected',
        maxSizeReached: false,
      };
    }

    // Sync chain with current selection
    this.syncChainWithSelection(currentSelection);

    console.log(`[ConnectedSelection] Selecting to fit constraints: ${constraints.maxLength}x${constraints.maxWidth}x${constraints.maxHeight} (model units)`);

    // Ensure index is built
    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) {
      return {
        success: false,
        addedElements: [],
        totalSelected: currentSelection.length,
        message: 'No viewer available',
        maxSizeReached: false,
      };
    }

    const models = viewer.getModels?.() || [];
    const model = models.find((m: any) => {
      const id = m.modelId || m.id;
      return id && !id.includes('markup');
    });

    if (model) {
      const modelId = model.modelId || model.id;
      if (!this.indexBuilt || this.indexModelId !== modelId) {
        await this.buildIndex(model, modelId);
      }
    }

    // Check initial selection fits
    const initialBBox = this.calculateCombinedBoundingBox(currentSelection);
    
    // Debug: Log initial bounding box details
    if (initialBBox) {
      const dims = this.getBoundingBoxDimensions(initialBBox);
      console.log(`[ConnectedSelection] Initial selection bbox: ${dims.length.toFixed(1)}x${dims.width.toFixed(1)}x${dims.height.toFixed(1)} (model units)`);
      console.log(`[ConnectedSelection] Constraints: ${constraints.maxLength}x${constraints.maxWidth}x${constraints.maxHeight}`);
    } else {
      console.log(`[ConnectedSelection] WARNING: No bounding box found for initial selection`);
    }
    
    if (initialBBox && !this.fitsInConstraints(initialBBox, constraints)) {
      const dims = this.getBoundingBoxDimensions(initialBBox);
      console.log(`[ConnectedSelection] Initial selection already exceeds constraints: ${dims.length.toFixed(1)}x${dims.width.toFixed(1)}x${dims.height.toFixed(1)} > ${constraints.maxLength}x${constraints.maxWidth}x${constraints.maxHeight}`);
      return {
        success: false,
        addedElements: [],
        totalSelected: currentSelection.length,
        message: 'Selection already exceeds shipping size',
        dimensions: dims,
        maxSizeReached: true,
      };
    }

    const allAddedElements: string[] = [];
    let currentChain = [...this._selectionChain()];
    let maxSizeReached = false;
    let iterations = 0;
    const maxIterations = 100; // Safety limit - reduced for performance

    // Bidirectional growth: alternate between forward and backward
    let forwardExhausted = false;
    let backwardExhausted = false;

    while (iterations < maxIterations) {
      iterations++;

      // Check if both directions are exhausted
      if (forwardExhausted && backwardExhausted) {
        console.log('[ConnectedSelection] Both directions exhausted');
        break;
      }

      // Determine which direction to try
      const direction: 'forward' | 'backward' = 
        forwardExhausted ? 'backward' : 
        backwardExhausted ? 'forward' :
        (iterations % 2 === 1) ? 'forward' : 'backward'; // Alternate

      // Find next connected element
      const result = await this.getNextConnectedElements(currentChain, direction);

      if (result.elements.length === 0) {
        // No more elements in this direction
        if (direction === 'forward') {
          forwardExhausted = true;
          console.log('[ConnectedSelection] Forward direction exhausted');
        } else {
          backwardExhausted = true;
          console.log('[ConnectedSelection] Backward direction exhausted');
        }
        continue;
      }

      // Check if adding this element would exceed constraints
      const candidateChain = direction === 'forward'
        ? [...currentChain, ...result.elements]
        : [...result.elements, ...currentChain];

      const candidateBBox = this.calculateCombinedBoundingBox(candidateChain);
      
      if (candidateBBox && !this.fitsInConstraints(candidateBBox, constraints)) {
        // Would exceed constraints - mark direction as exhausted
        const dims = this.getBoundingBoxDimensions(candidateBBox);
        console.log(`[ConnectedSelection] Element would exceed constraints (${dims.length.toFixed(1)}x${dims.width.toFixed(1)}x${dims.height.toFixed(1)} > max ${constraints.maxLength}), stopping ${direction}`);
        
        if (direction === 'forward') {
          forwardExhausted = true;
        } else {
          backwardExhausted = true;
        }
        maxSizeReached = true;
        continue;
      }

      // Add element to chain
      currentChain = candidateChain;
      allAddedElements.push(...result.elements);
      
      console.log(`[ConnectedSelection] Added element ${direction}, total: ${currentChain.length}`);
    }
    
    if (iterations >= maxIterations) {
      console.warn('[ConnectedSelection] Hit max iterations limit');
    }

    // Update the selection chain
    this._selectionChain.set(currentChain);

    // Calculate final dimensions
    const finalBBox = this.calculateCombinedBoundingBox(currentChain);
    const finalDims = finalBBox ? this.getBoundingBoxDimensions(finalBBox) : undefined;

    const message = maxSizeReached
      ? `Selected ${currentChain.length} elements - max trailer size reached`
      : `Selected ${currentChain.length} elements (all connected)`;

    console.log(`[ConnectedSelection] Selection complete: ${currentChain.length} elements, added ${allAddedElements.length}`);
    if (finalDims) {
      console.log(`[ConnectedSelection] Final dimensions: ${finalDims.length.toFixed(1)}x${finalDims.width.toFixed(1)}x${finalDims.height.toFixed(1)} (model units)`);
    }

    return {
      success: allAddedElements.length > 0 || currentSelection.length > 0,
      addedElements: allAddedElements,
      totalSelected: currentChain.length,
      message,
      dimensions: finalDims,
      maxSizeReached,
    };
  }

  /**
   * Select all connected elements starting from the current selection
   * Uses BFS to find all connected elements up to maxElements limit
   * 
   * Boundary behavior:
   * - Equipment: STOP (don't cross equipment boundaries)
   * - Isolation (valves, dampers): CONTINUE (include in selection)
   * - Size changes: CONTINUE (include in selection)
   * - System changes: STOP (don't cross system boundaries)
   * - Domain changes: STOP (don't cross domain boundaries)
   * 
   * @param currentSelection Current selection from the viewer
   * @returns Result with all connected elements
   */
  async selectAllConnected(currentSelection: string[]): Promise<GrowSelectionResult> {
    if (currentSelection.length === 0) {
      console.log('[ConnectedSelection] No elements selected');
      return {
        success: false,
        addedElements: [],
        totalSelected: 0,
        message: 'No elements selected',
      };
    }

    // Sync chain with current selection
    this.syncChainWithSelection(currentSelection);

    const maxElements = this.configService.config().behavior.maxElementsSelectAll;
    console.log(`[ConnectedSelection] Selecting all connected elements (max: ${maxElements})`);

    // Ensure index is built
    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) {
      return {
        success: false,
        addedElements: [],
        totalSelected: currentSelection.length,
        message: 'No viewer available',
      };
    }

    const models = viewer.getModels?.() || [];
    const model = models.find((m: any) => {
      const id = m.modelId || m.id;
      return id && !id.includes('markup');
    });

    if (!model) {
      return {
        success: false,
        addedElements: [],
        totalSelected: currentSelection.length,
        message: 'No model available',
      };
    }

    const modelId = model.modelId || model.id;
    if (!this.indexBuilt || this.indexModelId !== modelId) {
      await this.buildIndex(model, modelId);
    }

    // Get reference properties from first selected element for boundary checking
    const firstParsed = this.parseElementId(currentSelection[0]);
    const referenceSystemTemplate = firstParsed ? this.systemTemplateCache.get(firstParsed.entityId) : undefined;
    const referenceDomain = firstParsed ? this.domainCache.get(firstParsed.entityId) : undefined;

    // BFS to find all connected elements with selective boundary checking
    const visited = new Set<string>(currentSelection);
    const visitedEntityIds = new Set<number>();
    for (const id of currentSelection) {
      const parsed = this.parseElementId(id);
      if (parsed) visitedEntityIds.add(parsed.entityId);
    }
    
    const queue = [...currentSelection];
    const allAddedElements: string[] = [];
    let boundaryReached: BoundaryType = 'none';

    while (queue.length > 0 && visited.size < maxElements) {
      const currentId = queue.shift()!;
      const currentParsed = this.parseElementId(currentId);
      if (!currentParsed) continue;

      // Get ALL adjacent elements from this entity using the connection graph
      const adjacentEntityIds = await this.getAllAdjacentEntityIds(currentParsed.entityId, visitedEntityIds);
      
      for (const candidateEntityId of adjacentEntityIds) {
        const candidateId = `${modelId}-${candidateEntityId}`;
        
        if (!visited.has(candidateId) && visited.size < maxElements) {
          // Check selective boundaries (Equipment, System, Domain - but NOT isolation or size)
          const boundaryCheck = this.isSelectAllBoundary(candidateEntityId, referenceSystemTemplate, referenceDomain);
          
          if (boundaryCheck.isBoundary) {
            console.log(`[ConnectedSelection] Boundary reached: ${boundaryCheck.reason}`);
            boundaryReached = boundaryCheck.type;
            // Don't add the boundary element, continue to other elements
            continue;
          }
          
          visited.add(candidateId);
          visitedEntityIds.add(candidateEntityId);
          queue.push(candidateId);
          allAddedElements.push(candidateId);
        }
      }
    }

    // Update the selection chain with all visited elements
    const allElements = Array.from(visited);
    this._selectionChain.set(allElements);

    let message: string;
    if (visited.size >= maxElements) {
      message = `Selected ${allElements.length} elements (max limit reached)`;
    } else if (boundaryReached !== 'none') {
      message = `Selected ${allElements.length} elements (stopped at ${boundaryReached})`;
    } else {
      message = `Selected ${allElements.length} elements (all connected)`;
    }

    console.log(`[ConnectedSelection] Select all complete: ${allElements.length} elements, added ${allAddedElements.length}`);

    return {
      success: allAddedElements.length > 0 || currentSelection.length > 0,
      addedElements: allAddedElements,
      totalSelected: allElements.length,
      message,
      boundaryReached: boundaryReached !== 'none' ? boundaryReached : undefined,
    };
  }

  /**
   * Get ALL adjacent entity IDs for an entity using the connection graph and spatial proximity
   * This is used by selectAllConnected for BFS traversal
   */
  private async getAllAdjacentEntityIds(entityId: number, excludeEntityIds: Set<number>): Promise<number[]> {
    const adjacentIds: number[] = [];
    
    // Method 1: From connection graph (explicit connections - Tier 1)
    const connections = this.connectionGraph.get(entityId) || [];
    for (const connUniqueId of connections) {
      const connEntityId = this.uniqueIdToEntityId.get(connUniqueId);
      if (connEntityId !== undefined && !excludeEntityIds.has(connEntityId)) {
        adjacentIds.push(connEntityId);
      }
    }

    // Method 2: From bounding box adjacency (Tier 3)
    const bbox = this.boundingBoxCache.get(entityId);
    if (bbox) {
      const tolerance = this.isIfcModel ? 1500 : 50; // Use larger tolerance for IFC
      
      for (const [candidateEntityId, candidateBbox] of this.boundingBoxCache.entries()) {
        if (candidateEntityId === entityId || excludeEntityIds.has(candidateEntityId)) continue;
        if (adjacentIds.includes(candidateEntityId)) continue; // Already found via connections
        
        if (this.areBoundingBoxesAdjacent(bbox, candidateBbox, tolerance)) {
          // Additional check: same system template preferred
          const entitySystem = this.systemTemplateCache.get(entityId);
          const candidateSystem = this.systemTemplateCache.get(candidateEntityId);
          
          if (entitySystem && candidateSystem && entitySystem === candidateSystem) {
            adjacentIds.push(candidateEntityId);
          } else if (!entitySystem || !candidateSystem) {
            // If system template unknown, include based on proximity
            adjacentIds.push(candidateEntityId);
          }
        }
      }
    }

    return adjacentIds;
  }

  /**
   * Check if an element is a boundary for selectAllConnected
   * Only stops at: Equipment, System changes, Domain changes
   * Continues through: Isolation elements, Size changes
   */
  private isSelectAllBoundary(
    entityId: number,
    referenceSystemTemplate?: string,
    referenceDomain?: DomainType
  ): BoundaryDetectionResult {
    const category = this.categoryCache.get(entityId);
    const typeName = this.typeNameCache.get(entityId);
    const familyName = this.familyNameCache.get(entityId);
    const domain = this.domainCache.get(entityId);
    const systemTemplate = this.systemTemplateCache.get(entityId);
    
    // Check for equipment boundary - STOP
    if (this.isEquipmentElement(category, typeName, familyName)) {
      return {
        isBoundary: true,
        type: 'equipment',
        reason: `Equipment: ${typeName || familyName || category}`,
      };
    }
    
    // Check for system change boundary - STOP
    if (referenceSystemTemplate && systemTemplate && referenceSystemTemplate !== systemTemplate) {
      return {
        isBoundary: true,
        type: 'systemChange',
        reason: `System change: ${referenceSystemTemplate} → ${systemTemplate}`,
      };
    }
    
    // Check for domain change boundary - STOP
    if (referenceDomain && domain && referenceDomain !== domain && 
        referenceDomain !== DomainType.None && domain !== DomainType.None) {
      return {
        isBoundary: true,
        type: 'domainChange',
        reason: `Domain change: ${referenceDomain} → ${domain}`,
      };
    }
    
    // Isolation elements (valves, dampers) - CONTINUE (no boundary)
    // Size changes - CONTINUE (no boundary)
    
    return { isBoundary: false, type: 'none' };
  }

  /**
   * Select a linear run from a starting element in one direction only
   * Ideal for assembly/spool creation - creates contiguous, fabrication-friendly selections
   * 
   * @param startElementId Starting element
   * @param direction 'forward', 'backward', or 'auto' (detect best direction)
   * @param maxElements Maximum elements to include
   * @param stopAtBranches Whether to stop when hitting a Tee/branch point
   * @returns Result with linear selection
   */
  async selectLinearRun(
    startElementId: string,
    direction: 'forward' | 'backward' | 'auto',
    maxElements: number,
    stopAtBranches: boolean = true
  ): Promise<GrowSelectionResult> {
    console.log(`[ConnectedSelection] Selecting linear run (direction: ${direction}, max: ${maxElements}, stopAtBranches: ${stopAtBranches})`);

    const parsed = this.parseElementId(startElementId);
    if (!parsed) {
      return {
        success: false,
        addedElements: [],
        totalSelected: 0,
        message: 'Invalid element ID',
      };
    }

    const { modelId, entityId: startEntityId } = parsed;

    // Ensure index is built
    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) {
      return {
        success: false,
        addedElements: [],
        totalSelected: 0,
        message: 'No viewer available',
      };
    }

    const models = viewer.getModels?.() || [];
    const model = models.find((m: any) => {
      const id = m.modelId || m.id;
      return id === modelId || (!id?.includes('markup') && !this.indexBuilt);
    });

    if (model && (!this.indexBuilt || this.indexModelId !== modelId)) {
      await this.buildIndex(model, modelId);
    }

    // Determine actual direction if 'auto'
    let actualDirection: 'forward' | 'backward' = direction === 'auto' ? 'forward' : direction;
    
    if (direction === 'auto') {
      // Try to detect best direction based on connections
      // Prefer direction with more/larger elements
      const forwardResult = await this.getNextConnectedElements([startElementId], 'forward');
      const backwardResult = await this.getNextConnectedElements([startElementId], 'backward');
      
      // Check if one direction has connections and the other doesn't
      if (forwardResult.elements.length > 0 && backwardResult.elements.length === 0) {
        actualDirection = 'forward';
      } else if (backwardResult.elements.length > 0 && forwardResult.elements.length === 0) {
        actualDirection = 'backward';
      } else if (forwardResult.elements.length > 0 && backwardResult.elements.length > 0) {
        // Both have connections - prefer forward, but could add size-based heuristic here
        actualDirection = 'forward';
      }
      
      console.log(`[ConnectedSelection] Auto-detected direction: ${actualDirection}`);
    }

    // Build the linear selection in one direction only
    const selectedElements: string[] = [startElementId];
    const allAddedElements: string[] = [];
    let stoppedReason: string = 'end of run';
    let boundaryReached: BoundaryType = 'none';

    while (selectedElements.length < maxElements) {
      // Get the frontier element (last in forward, first in backward)
      const frontierElement = actualDirection === 'forward' 
        ? selectedElements[selectedElements.length - 1]
        : selectedElements[0];
      
      const frontierParsed = this.parseElementId(frontierElement);
      if (!frontierParsed) break;

      // Check if frontier element is a branch point (Tee/Cross with 3+ connections)
      if (stopAtBranches && this.isBranchElement(frontierParsed.entityId)) {
        // Only stop if we've added at least one element beyond the start
        if (selectedElements.length > 1) {
          console.log(`[ConnectedSelection] Stopping at branch element ${frontierParsed.entityId}`);
          stoppedReason = 'branch point (Tee)';
          break;
        }
      }

      // Get next connected element in the chosen direction
      const result = await this.getNextConnectedElements([frontierElement], actualDirection);

      if (result.elements.length === 0) {
        console.log(`[ConnectedSelection] No more elements in ${actualDirection} direction`);
        stoppedReason = 'end of run';
        break;
      }

      const nextElement = result.elements[0];
      const nextParsed = this.parseElementId(nextElement);
      
      if (!nextParsed) break;

      // Check boundary conditions
      const boundaryCheck = this.isBoundaryElement(nextParsed.entityId, frontierParsed.entityId);
      if (boundaryCheck.isBoundary) {
        console.log(`[ConnectedSelection] Boundary reached: ${boundaryCheck.reason}`);
        stoppedReason = boundaryCheck.reason || boundaryCheck.type;
        boundaryReached = boundaryCheck.type;
        break;
      }

      // Check if next element is a branch point we should stop at
      if (stopAtBranches && this.isBranchElement(nextParsed.entityId)) {
        // Include the Tee itself but don't continue beyond it
        if (actualDirection === 'forward') {
          selectedElements.push(nextElement);
        } else {
          selectedElements.unshift(nextElement);
        }
        allAddedElements.push(nextElement);
        console.log(`[ConnectedSelection] Including branch element ${nextParsed.entityId}, then stopping`);
        stoppedReason = 'branch point (Tee)';
        break;
      }

      // Add the element to the selection
      if (actualDirection === 'forward') {
        selectedElements.push(nextElement);
      } else {
        selectedElements.unshift(nextElement);
      }
      allAddedElements.push(nextElement);
    }

    // Update selection chain
    this._selectionChain.set(selectedElements);

    const message = selectedElements.length >= maxElements
      ? `Selected ${selectedElements.length} elements (max limit)`
      : `Selected ${selectedElements.length} elements (${stoppedReason})`;

    console.log(`[ConnectedSelection] Linear run complete: ${selectedElements.length} elements, direction: ${actualDirection}`);

    return {
      success: selectedElements.length > 0,
      addedElements: allAddedElements,
      totalSelected: selectedElements.length,
      message,
      boundaryReached: boundaryReached !== 'none' ? boundaryReached : undefined,
    };
  }

  /**
   * Criteria for selecting similar elements
   */
  static readonly SIMILAR_CRITERIA = {
    CATEGORY: 'category',
    SIZE: 'size',
    SYSTEM_TYPE: 'systemType',
    SERVICE_TYPE: 'serviceType',
    DOMAIN: 'domain',
  } as const;

  /**
   * Select elements similar to the reference element based on specified criteria
   * @param referenceElementId Element to match against
   * @param criteria Array of criteria to match (default: category + size)
   * @param scope 'model' for entire model, 'connected' for only connected elements
   * @returns Result with matching elements
   */
  async selectSimilar(
    referenceElementId: string,
    criteria: string[] = ['category', 'size'],
    scope: 'model' | 'connected' = 'model'
  ): Promise<GrowSelectionResult> {
    console.log(`[ConnectedSelection] Selecting similar elements (criteria: ${criteria.join(', ')}, scope: ${scope})`);

    const parsed = this.parseElementId(referenceElementId);
    if (!parsed) {
      return {
        success: false,
        addedElements: [],
        totalSelected: 0,
        message: 'Invalid element ID',
      };
    }

    const { modelId, entityId: refEntityId } = parsed;

    // Ensure index is built
    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) {
      return {
        success: false,
        addedElements: [],
        totalSelected: 0,
        message: 'No viewer available',
      };
    }

    const models = viewer.getModels?.() || [];
    const model = models.find((m: any) => {
      const id = m.modelId || m.id;
      return id === modelId;
    });

    if (model && (!this.indexBuilt || this.indexModelId !== modelId)) {
      await this.buildIndex(model, modelId);
    }

    // Get reference element properties
    const refCategory = this.categoryCache.get(refEntityId);
    const refSize = this.sizeCache.get(refEntityId);
    const refSystemTemplate = this.systemTemplateCache.get(refEntityId);
    const refServiceType = this.serviceTypeCache.get(refEntityId);
    const refDomain = this.domainCache.get(refEntityId);

    console.log(`[ConnectedSelection] Reference element properties:`, {
      category: refCategory,
      size: refSize,
      systemTemplate: refSystemTemplate?.slice(-8),
      serviceType: refServiceType,
      domain: refDomain,
    });

    // Determine which entities to search
    let searchEntities: Set<number>;
    if (scope === 'connected') {
      // First select all connected, then filter
      const connectedResult = await this.selectAllConnected([referenceElementId]);
      searchEntities = new Set<number>();
      for (const elementId of connectedResult.addedElements) {
        const p = this.parseElementId(elementId);
        if (p) searchEntities.add(p.entityId);
      }
      searchEntities.add(refEntityId);
    } else {
      searchEntities = this.validEntityIds;
    }

    // Find matching elements
    const matches: string[] = [];
    const maxElements = this.configService.config().behavior.maxElementsSelectAll;
    const sizeTolerance = 5; // mm tolerance for size matching

    for (const candidateId of searchEntities) {
      if (matches.length >= maxElements) break;

      let isMatch = true;

      for (const criterion of criteria) {
        switch (criterion) {
          case 'category':
            const candCategory = this.categoryCache.get(candidateId);
            if (refCategory && candCategory && candCategory !== refCategory) {
              // Allow compatible categories
              if (!this.categoriesAreCompatible(refCategory, candCategory)) {
                isMatch = false;
              }
            } else if (refCategory && !candCategory) {
              isMatch = false;
            }
            break;

          case 'size':
            const candSize = this.sizeCache.get(candidateId);
            if (refSize !== undefined && candSize !== undefined) {
              if (Math.abs(refSize - candSize) > sizeTolerance) {
                isMatch = false;
              }
            } else if (refSize !== undefined && candSize === undefined) {
              isMatch = false;
            }
            break;

          case 'systemType':
            const candSystemTemplate = this.systemTemplateCache.get(candidateId);
            if (refSystemTemplate && candSystemTemplate !== refSystemTemplate) {
              isMatch = false;
            }
            break;

          case 'serviceType':
            const candServiceType = this.serviceTypeCache.get(candidateId);
            if (refServiceType && candServiceType !== refServiceType) {
              isMatch = false;
            }
            break;

          case 'domain':
            const candDomain = this.domainCache.get(candidateId);
            if (refDomain && refDomain !== DomainType.None && candDomain !== refDomain) {
              isMatch = false;
            }
            break;
        }

        if (!isMatch) break;
      }

      if (isMatch) {
        matches.push(`${modelId}-${candidateId}`);
      }
    }

    // Update selection chain
    this._selectionChain.set(matches);

    const message = matches.length > 1
      ? `Found ${matches.length} similar elements`
      : matches.length === 1
        ? 'Only 1 matching element (the selected one)'
        : 'No similar elements found';

    console.log(`[ConnectedSelection] Select similar complete: ${matches.length} matches`);

    return {
      success: matches.length > 0,
      addedElements: matches.filter(id => id !== referenceElementId),
      totalSelected: matches.length,
      message,
    };
  }

  /**
   * Select the path between two elements using BFS
   * @param startElementId Starting element
   * @param endElementId Ending element
   * @returns Result with path elements
   */
  async selectPath(startElementId: string, endElementId: string): Promise<GrowSelectionResult> {
    console.log(`[ConnectedSelection] Selecting path from ${startElementId} to ${endElementId}`);

    // Parse element IDs
    const startParsed = this.parseElementId(startElementId);
    const endParsed = this.parseElementId(endElementId);

    if (!startParsed || !endParsed) {
      return {
        success: false,
        addedElements: [],
        totalSelected: 0,
        message: 'Invalid element IDs',
      };
    }

    if (startParsed.modelId !== endParsed.modelId) {
      return {
        success: false,
        addedElements: [],
        totalSelected: 0,
        message: 'Elements are in different models',
      };
    }

    const modelId = startParsed.modelId;
    const startEntityId = startParsed.entityId;
    const endEntityId = endParsed.entityId;

    // Ensure index is built
    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) {
      return {
        success: false,
        addedElements: [],
        totalSelected: 0,
        message: 'No viewer available',
      };
    }

    const models = viewer.getModels?.() || [];
    const model = models.find((m: any) => {
      const id = m.modelId || m.id;
      return id === modelId;
    });

    if (model && (!this.indexBuilt || this.indexModelId !== modelId)) {
      await this.buildIndex(model, modelId);
    }

    // BFS to find path
    const path = this.findPathBFS(startEntityId, endEntityId, modelId);

    if (!path || path.length === 0) {
      return {
        success: false,
        addedElements: [],
        totalSelected: 0,
        message: 'No path found between elements',
      };
    }

    // Convert to element IDs
    const pathElementIds = path.map(entityId => `${modelId}-${entityId}`);
    
    // Update selection chain
    this._selectionChain.set(pathElementIds);

    console.log(`[ConnectedSelection] Path found: ${path.length} elements`);

    return {
      success: true,
      addedElements: pathElementIds.slice(1), // Exclude start element
      totalSelected: pathElementIds.length,
      message: `Path: ${pathElementIds.length} elements`,
    };
  }

  /**
   * Find the shortest path between two elements using BFS
   * @param startEntityId Starting entity ID
   * @param endEntityId Ending entity ID
   * @param modelId Model ID
   * @returns Array of entity IDs representing the path, or null if no path found
   */
  private findPathBFS(startEntityId: number, endEntityId: number, modelId: string): number[] | null {
    if (startEntityId === endEntityId) {
      return [startEntityId];
    }

    const maxIterations = this.configService.config().behavior.maxElementsSelectAll;
    const visited = new Set<number>();
    const queue: Array<{ entityId: number; path: number[] }> = [];
    
    // Initialize with start element
    queue.push({ entityId: startEntityId, path: [startEntityId] });
    visited.add(startEntityId);

    let iterations = 0;

    while (queue.length > 0 && iterations < maxIterations) {
      iterations++;
      const current = queue.shift()!;

      // Get all connections from this element
      const connections = this.connectionGraph.get(current.entityId) || [];
      
      // Also check parsed connections for elements without explicit connection IDs
      const parsedConnections = this.parsedConnectionsCache.get(current.entityId) || [];
      const allConnectedUniqueIds = new Set<string>(connections);
      
      // Add parsed connections that have connected IDs
      for (const pc of parsedConnections) {
        if (pc.connectedId) {
          allConnectedUniqueIds.add(pc.connectedId);
        }
      }

      for (const connUniqueId of allConnectedUniqueIds) {
        const connEntityId = this.uniqueIdToEntityId.get(connUniqueId);
        
        if (connEntityId === undefined || visited.has(connEntityId)) {
          continue;
        }

        const newPath = [...current.path, connEntityId];

        // Found the target!
        if (connEntityId === endEntityId) {
          return newPath;
        }

        visited.add(connEntityId);
        queue.push({ entityId: connEntityId, path: newPath });
      }

      // Also try proximity-based connections for path finding
      // This helps find paths when explicit connections are missing
      if (queue.length === 0 && !visited.has(endEntityId)) {
        // Check if there are nearby unvisited elements
        const sourceBBox = this.boundingBoxCache.get(current.entityId);
        if (sourceBBox) {
          const tolerance = this.configService.config().tolerances.tier3BoundingBox;
          
          for (const candidateId of this.validEntityIds) {
            if (visited.has(candidateId)) continue;
            
            const candidateBBox = this.boundingBoxCache.get(candidateId);
            if (!candidateBBox) continue;
            
            const adjacency = this.checkBoundingBoxAdjacency(sourceBBox, candidateBBox, tolerance);
            if (adjacency.isAdjacent) {
              const newPath = [...current.path, candidateId];
              
              if (candidateId === endEntityId) {
                return newPath;
              }
              
              visited.add(candidateId);
              queue.push({ entityId: candidateId, path: newPath });
            }
          }
        }
      }
    }

    console.log(`[ConnectedSelection] Path search exhausted after ${iterations} iterations`);
    return null;
  }

  /**
   * Build connectivity index for faster lookups
   * Call this once after model loads
   */
  async buildIndex(model: any, modelId: string): Promise<void> {
    if (this.indexBuilt && this.indexModelId === modelId) {
      console.log('[ConnectedSelection] Index already built for this model, skipping');
      return;
    }

    // If already building, wait for it
    if (this.indexBuildPromise) {
      return this.indexBuildPromise;
    }

    this._isIndexBuilding.set(true);
    this.indexBuildPromise = this._buildConnectivityIndex(model, modelId);
    await this.indexBuildPromise;
    this.indexBuildPromise = null;
    this._isIndexBuilding.set(false);
  }

  /**
   * Clear the connectivity index (call when model changes)
   */
  clearIndex(): void {
    this.propertyCache.clear();
    this.uniqueIdToEntityId.clear();
    this.entityIdToUniqueId.clear();
    this.connectionGraph.clear();
    this.parsedConnectionsCache.clear();
    this.domainCache.clear();
    this.validEntityIds.clear();
    this.boundingBoxCache.clear();
    this.categoryCache.clear();
    this.systemTemplateCache.clear();
    this.serviceTypeCache.clear();
    this.systemTemplateToEntities.clear();
    this.systemNameCache.clear();
    this.systemNameToEntities.clear();
    this.typeNameCache.clear();
    this.familyNameCache.clear();
    this.sizeCache.clear();
    this.fabricationServiceCache.clear();
    this.connectorTypeCache.clear();
    this.groupNumberCache.clear();
    this.groupNumberToEntities.clear();
    this.spoolTagCache.clear();
    this.spoolTagToEntities.clear();
    this.spoolIndexModelId = '';
    this.computedBoundingBoxes.clear();
    this.emOriginCache.clear();
    this.fittingCache.clear();
    this.connectorEndpointsCache.clear();
    this.lengthCache.clear();
    this.elevationCache.clear();
    this.isIfcModel = false;
    this.hasElevationData = false;
    this.indexBuilt = false;
    this.indexBuildPromise = null;
    this.indexModelId = '';
    this._indexStats.set(null);
    this._modelQuality.set(null);
    this._pendingAutoConfig.set(null);
    console.log('[ConnectedSelection] Connectivity index cleared');
  }

  /**
   * Check if index is built for a specific model
   */
  isIndexBuiltForModel(modelId: string): boolean {
    return this.indexBuilt && this.indexModelId === modelId;
  }

  /**
   * Get adaptive tolerance multiplier based on model quality.
   * 
   * For high-quality models, we use strict tolerances.
   * For low-quality models, we relax tolerances to increase chances of finding connections.
   */
  getAdaptiveToleranceMultiplier(): number {
    const strategyConfig = this.configService.config().strategy;
    
    if (!strategyConfig.enableAdaptiveTolerances) {
      return 1.0;
    }
    
    const quality = this._modelQuality();
    if (!quality) {
      return 1.0;
    }
    
    if (quality.overallQuality >= strategyConfig.strictToleranceQualityThreshold) {
      // High quality - use strict tolerances (multiplier = 1.0 or less)
      return 0.8;
    } else if (quality.overallQuality >= 50) {
      // Medium quality - use default tolerances
      return 1.0;
    } else {
      // Low quality - relax tolerances
      return strategyConfig.lowQualityToleranceMultiplier;
    }
  }

  // ============================================
  // PRIVATE: MODEL QUALITY CALCULATION
  // ============================================

  /**
   * Calculate model quality metrics from index statistics.
   */
  private _calculateModelQuality(
    totalEntities: number,
    withConnections: number,
    withBoundingBoxes: number,
    withSystemTemplate: number
  ): void {
    if (totalEntities === 0) {
      this._modelQuality.set(null);
      return;
    }
    
    // Calculate coverage percentages
    const connectionDataCoverage = (withConnections / totalEntities) * 100;
    const bboxReliability = ((withBoundingBoxes - this.computedBoundingBoxes.size) / Math.max(withBoundingBoxes, 1)) * 100;
    const systemTemplateConsistency = (withSystemTemplate / totalEntities) * 100;
    
    // Calculate System Name coverage (important for pipes)
    const systemNameCoverage = (this.systemNameCache.size / totalEntities) * 100;
    
    // Calculate connector endpoint coverage (important for ducts/fabrication)
    const connectorEndpointCoverage = (this.connectorEndpointsCache.size / totalEntities) * 100;
    
    // Detect fabrication-specific data (eM_Origin, C1/C2 connectors, Fabrication Service)
    const hasEmOrigin = this.emOriginCache.size > totalEntities * 0.1;
    const hasConnectorEndpoints = this.connectorEndpointsCache.size > totalEntities * 0.1;
    const hasFabricationService = this.fabricationServiceCache.size > totalEntities * 0.1;
    const hasFabricationData = hasEmOrigin || hasConnectorEndpoints || hasFabricationService;
    
    // Determine model source type
    let modelSource: 'fabrication' | 'standard' | 'legacy';
    if (hasFabricationData) {
      modelSource = 'fabrication';
    } else if (bboxReliability > 70) {
      modelSource = 'standard';
    } else {
      modelSource = 'legacy';
    }
    
    // Calculate average element size (rough estimate from bounding boxes)
    let totalSize = 0;
    let sizeCount = 0;
    for (const [, bbox] of this.boundingBoxCache) {
      const dx = Math.abs(bbox.max.x - bbox.min.x);
      const dy = Math.abs(bbox.max.y - bbox.min.y);
      const dz = Math.abs(bbox.max.z - bbox.min.z);
      totalSize += Math.max(dx, dy, dz);
      sizeCount++;
    }
    const averageElementSize = sizeCount > 0 ? totalSize / sizeCount : 0;
    
    // Calculate overall quality score (weighted average)
    // Connection data is most important (40%)
    // Bbox reliability is second (30%)
    // System template is third (30%)
    const overallQuality = Math.round(
      connectionDataCoverage * 0.4 +
      Math.max(0, bboxReliability) * 0.3 +
      systemTemplateConsistency * 0.3
    );
    
    // Determine quality tier based on multiple factors
    let qualityTier: 'excellent' | 'good' | 'fair' | 'poor';
    
    // Excellent: Has explicit connections OR System Name (pipes)
    if (connectionDataCoverage > 80 || systemNameCoverage > 50) {
      qualityTier = 'excellent';
    // Good: Has connection points OR good System Template coverage
    } else if (connectionDataCoverage > 50 || systemTemplateConsistency > 70) {
      qualityTier = 'good';
    // Fair: Has real bounding boxes and not too many computed
    } else if (bboxReliability > 70 && this.computedBoundingBoxes.size < totalEntities * 0.3) {
      qualityTier = 'fair';
    // Poor: Minimal reliable data
    } else {
      qualityTier = 'poor';
    }
    
    const quality: ModelQualityMetrics = {
      connectionDataCoverage: Math.round(connectionDataCoverage),
      bboxReliability: Math.round(Math.max(0, bboxReliability)),
      systemTemplateConsistency: Math.round(systemTemplateConsistency),
      averageElementSize,
      overallQuality,
      qualityTier,
      modelSource,
      hasFabricationData,
      systemNameCoverage: Math.round(systemNameCoverage),
      connectorEndpointCoverage: Math.round(connectorEndpointCoverage),
    };
    
    this._modelQuality.set(quality);
    
    console.log(
      `[ConnectedSelection] Model quality: ${qualityTier} (${overallQuality}%) - ` +
      `Source: ${modelSource}, Fabrication: ${hasFabricationData}, ` +
      `Connections: ${connectionDataCoverage.toFixed(0)}%, ` +
      `SystemName: ${systemNameCoverage.toFixed(0)}%, ` +
      `C1/C2: ${connectorEndpointCoverage.toFixed(0)}%`
    );
  }

  // ============================================
  // PRIVATE: INDEX BUILDING
  // ============================================

  private async _buildConnectivityIndex(model: any, modelId: string): Promise<void> {
    console.log(`[ConnectedSelection] Building connectivity index for model: ${modelId}...`);
    const startTime = Date.now();

    // Clear existing caches
    this.clearIndex();
    this.indexModelId = modelId;
    this.spoolIndexModelId = modelId;

    let foundCount = 0;
    let boundingBoxCount = 0;
    let errorCount = 0;
    let partialErrorCount = 0;
    let syntheticIdCount = 0; // Track how many elements use synthetic IDs
    let explicitConnectionCount = 0; // Track elements with explicit connection IDs
    // Track which property retrieval methods were successful
    let propsFromModelGetProps = 0;
    let propsFromViewerGetObjProps = 0;
    let propsFromModelGetObjProps = 0;
    // H14: Entity IDs can be much higher than 2000 in some models (e.g., TSR Mechanical has entity 17948)
    // Use a higher limit to ensure we capture all elements, but process in larger batches for efficiency
    const maxEntityId = 50000;
    const batchSize = 100;
    let consecutiveEmptyBatches = 0;
    const maxConsecutiveEmptyBatches = 10; // Stop early if we hit 10 consecutive batches with no valid entities

    for (let batchStart = 1; batchStart <= maxEntityId; batchStart += batchSize) {
      const batchEnd = Math.min(batchStart + batchSize - 1, maxEntityId);

      // Process batch sequentially to avoid worker overload
      for (let entityId = batchStart; entityId <= batchEnd; entityId++) {
        let props: any[] | null = null;
        let propsSource = '';
        
        // Try multiple methods to get properties with error handling
        // Method 1: model.getProperties (most reliable when available)
        try {
          const result = await model.getProperties(entityId);
          if (result && Array.isArray(result)) {
            props = result;
            propsSource = 'model.getProperties';
          }
        } catch (e) {
          // Log detailed error info for first few failures to help diagnose
          if (partialErrorCount < 5) {
            console.warn(`[ConnectedSelection] model.getProperties(${entityId}) error:`, e instanceof Error ? e.message : e);
          }
          partialErrorCount++;
        }
        
        // Method 2: Fallback to viewer.getObjectProperties if model.getProperties failed
        if (!props && this.viewerIntegration.getViewerInstance()?.getObjectProperties) {
          try {
            const viewer = this.viewerIntegration.getViewerInstance();
            const fullId = `${modelId}-${entityId}`;
            const result = await viewer.getObjectProperties(fullId);
            if (result && Array.isArray(result)) {
              props = result;
              propsSource = 'viewer.getObjectProperties';
            }
          } catch (e) {
            // Viewer method also failed, continue to next fallback
          }
        }
        
        // Method 3: Fallback to model.getObjectProperties if available
        if (!props && model.getObjectProperties) {
          try {
            const result = await model.getObjectProperties(entityId);
            if (result && Array.isArray(result)) {
              props = result;
              propsSource = 'model.getObjectProperties';
            }
          } catch (e) {
            // This method also failed
          }
        }

        // If we got valid properties, process them
        if (props && props.length > 0) {
          // Track which method was successful
          if (propsSource === 'model.getProperties') propsFromModelGetProps++;
          else if (propsSource === 'viewer.getObjectProperties') propsFromViewerGetObjProps++;
          else if (propsSource === 'model.getObjectProperties') propsFromModelGetObjProps++;
          
          this.validEntityIds.add(entityId);
          this.propertyCache.set(`${modelId}-${entityId}`, props);

          // Extract and cache category
          const category = this.extractCategory(props);
          if (category) {
            this.categoryCache.set(entityId, category);
          }

          // Extract and cache System Template and Service Type (for Tier 4)
          const systemTemplate = this.extractSystemTemplate(props);
          const serviceType = this.extractServiceType(props);

          if (systemTemplate) {
            this.systemTemplateCache.set(entityId, systemTemplate);
            if (!this.systemTemplateToEntities.has(systemTemplate)) {
              this.systemTemplateToEntities.set(systemTemplate, new Set());
            }
            this.systemTemplateToEntities.get(systemTemplate)!.add(entityId);
          }
          if (serviceType) {
            this.serviceTypeCache.set(entityId, serviceType);
          }

          // Extract and cache System Name (for Tier 0 - pipes only)
          // System Name identifies a SPECIFIC pipe run (e.g., "V 138")
          const systemName = this.extractSystemName(props);
          if (systemName) {
            this.systemNameCache.set(entityId, systemName);
            if (!this.systemNameToEntities.has(systemName)) {
              this.systemNameToEntities.set(systemName, new Set());
            }
            this.systemNameToEntities.get(systemName)!.add(entityId);
          }

          // Extract and cache Type Name, Family Name, and Size (for boundary detection)
          const typeName = this.extractTypeName(props);
          const familyName = this.extractFamilyName(props);
          const elementSize = this.extractElementSize(props);

          if (typeName) {
            this.typeNameCache.set(entityId, typeName);
          }
          if (familyName) {
            this.familyNameCache.set(entityId, familyName);
          }
          if (elementSize !== null) {
            this.sizeCache.set(entityId, elementSize);
          }

          // Extract and cache fabrication-specific properties (for Tier 3 enhancement)
          const fabricationService = this.extractFabricationService(props);
          const connectorTypes = this.extractConnectorTypes(props);
          const groupNumber = this.extractGroupNumber(props);
          const emOrigin = this.extractEmOrigin(props);
          
          // Cache eM_Origin if found - this is the REAL spatial position
          if (emOrigin) {
            this.emOriginCache.set(entityId, emOrigin);
          }
          
          // Extract and cache fitting status
          // CRITICAL: For MEP Fabrication Ductwork, category check fails - need eM_Fitting or Family Name
          const isFitting = this.extractIsFitting(props, category);
          this.fittingCache.set(entityId, isFitting);
          
          // Extract and cache connector endpoint sizes (for deterministic connector matching)
          const connectorEndpoints = this.extractConnectorEndpoints(props);
          if (connectorEndpoints) {
            this.connectorEndpointsCache.set(entityId, connectorEndpoints);
          }
          
          // Extract and cache element length (for endpoint gap calculation)
          const elementLength = this.extractLength(props);
          if (elementLength !== null) {
            this.lengthCache.set(entityId, elementLength);
          }
          
          // #region agent log
          // H1, H2: Log extraction results for first 10 entities with fab-specific properties
          if ((fabricationService || connectorTypes.length > 0) && this.fabricationServiceCache.size < 10) {
            fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'connected-element-selection.service.ts:1253',message:'IndexBuild: FabProperties extracted',data:{entityId,fabricationService,connectorTypes,groupNumber,systemTemplate:this.systemTemplateCache.get(entityId),isFitting,connectorEndpoints},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H1,H2'})}).catch(()=>{});
          }
          // #endregion
          
          if (fabricationService) {
            this.fabricationServiceCache.set(entityId, fabricationService);
          }
          if (connectorTypes.length > 0) {
            this.connectorTypeCache.set(entityId, connectorTypes);
          }
          if (groupNumber) {
            this.groupNumberCache.set(entityId, groupNumber);
            if (!this.groupNumberToEntities.has(groupNumber)) {
              this.groupNumberToEntities.set(groupNumber, new Set());
            }
            this.groupNumberToEntities.get(groupNumber)!.add(entityId);
          }

          // Extract and cache Spool Tag (for pre-existing spools from SysQue/C2F)
          const spoolTag = this.extractSpoolTag(props);
          if (spoolTag) {
            this.spoolTagCache.set(entityId, spoolTag);
            if (!this.spoolTagToEntities.has(spoolTag)) {
              this.spoolTagToEntities.set(spoolTag, new Set());
            }
            this.spoolTagToEntities.get(spoolTag)!.add(entityId);
          }
          
          // Extract and cache elevation data (for IFC/Revit models)
          const elevationData = this.extractElevationData(props);
          if (elevationData) {
            this.elevationCache.set(entityId, elevationData);
            this.hasElevationData = true;
          }

          // Extract unique ID or generate synthetic one
          // This ensures ALL valid entities get indexed for Tier 2/3/4 matching
          let uniqueId = this.extractElementUniqueId(props);
          const usedSyntheticId = !uniqueId;
          if (!uniqueId) {
            // Generate synthetic unique ID from modelId-entityId
            // This allows Tier 2/3/4 matching even without explicit connection IDs
            uniqueId = `${modelId}-entity-${entityId}`;
            syntheticIdCount++;
          }
          
          this.uniqueIdToEntityId.set(uniqueId, entityId);
          this.entityIdToUniqueId.set(entityId, uniqueId);

          // Extract and cache connections (may be empty for models without explicit connection data)
          const connectionIds = this.extractConnectionIds(props);
          this.connectionGraph.set(entityId, connectionIds);
          if (connectionIds.length > 0) {
            explicitConnectionCount++;
          }

          // Extract and cache parsed connections
          const parsedConns = this.extractParsedConnections(props);
          this.parsedConnectionsCache.set(entityId, parsedConns);

          // Extract and cache domain
          const domain = this.extractDomain(props);
          this.domainCache.set(entityId, domain);

          foundCount++;
          
          // Log first few synthetic ID usages for debugging
          if (usedSyntheticId && syntheticIdCount <= 3) {
            const psetNames = props.map((p: any) => p.name).join(', ');
            console.log(`[ConnectedSelection] Entity ${entityId} using synthetic ID. Property sets: [${psetNames}]`);
          }
        } else {
          // Properties failed - try to get entity info through alternative methods
          // This helps recover data for elements that failed getProperties
          try {
            // Try to at least check if the entity exists via getEntity
            const entity = await model.getEntity?.(entityId);
            if (entity) {
              this.validEntityIds.add(entityId);
              // Try to get bounds from entity directly
              const entityBounds = entity.bounds || entity.boundingBox;
              if (entityBounds?.min && entityBounds?.max) {
                this.boundingBoxCache.set(entityId, { min: entityBounds.min, max: entityBounds.max });
                boundingBoxCount++;
              }
            }
          } catch (fallbackError) {
            errorCount++;
          }
        }
      }

      // Small delay between batches to let UI breathe
      if (batchStart + batchSize <= maxEntityId) {
        await new Promise(resolve => setTimeout(resolve, 5));
      }
      
      // H14: Early termination - count valid entities found in this batch
      const validInBatch = Array.from({ length: batchEnd - batchStart + 1 }, (_, i) => batchStart + i)
        .filter(id => this.validEntityIds.has(id)).length;
      
      if (validInBatch === 0) {
        consecutiveEmptyBatches++;
        if (consecutiveEmptyBatches >= maxConsecutiveEmptyBatches) {
          console.log(`[ConnectedSelection] Early termination at entity ${batchEnd} after ${maxConsecutiveEmptyBatches} empty batches`);
          break;
        }
      } else {
        consecutiveEmptyBatches = 0; // Reset counter when we find valid entities
      }
    }

    // Second pass: Get bounding boxes only for valid entities
    console.log(`[ConnectedSelection] Getting bounding boxes for ${this.validEntityIds.size} valid entities...`);
    const viewer = this.viewerIntegration.getViewerInstance();
    let method1Count = 0,
      method2Count = 0,
      method3Count = 0,
      method4Count = 0;

    for (const entityId of this.validEntityIds) {
      try {
        let bounds: BoundingBox | null = null;

        // Method 1: Try model.getEntity()
        try {
          const entity = await model.getEntity(entityId);
          if (entity?.bounds || entity?.boundingBox) {
            const entityBounds = entity.bounds || entity.boundingBox;
            if (entityBounds?.min && entityBounds?.max) {
              bounds = { min: entityBounds.min, max: entityBounds.max };
              method1Count++;
            }
          }
        } catch (e) {
          /* not available */
        }

        // Method 2: Try viewer.getObjectBounds()
        if (!bounds && viewer?.getObjectBounds) {
          try {
            const fullId = `${modelId}-${entityId}`;
            const viewerBounds = await viewer.getObjectBounds(fullId);
            if (viewerBounds?.min && viewerBounds?.max) {
              bounds = { min: viewerBounds.min, max: viewerBounds.max };
              method2Count++;
            }
          } catch (e) {
            /* not available */
          }
        }

        // Method 3: Try model.getObjectBounds()
        if (!bounds && model.getObjectBounds) {
          try {
            const modelBounds = await model.getObjectBounds(entityId);
            if (modelBounds?.min && modelBounds?.max) {
              bounds = { min: modelBounds.min, max: modelBounds.max };
              method3Count++;
            }
          } catch (e) {
            /* not available */
          }
        }

        // Method 4: Compute from property data
        // WARNING: Computed bounding boxes have FAKE X/Y positions (always 0,0)
        // They should NOT be used for spatial adjacency checks!
        if (!bounds) {
          const props = this.propertyCache.get(`${modelId}-${entityId}`);
          if (props) {
            bounds = this.computeBoundingBoxFromProperties(props);
            if (bounds) {
              method4Count++;
              // Mark this as a computed bounding box with unreliable X/Y
              this.computedBoundingBoxes.add(entityId);
            }
          }
        }

        if (bounds) {
          this.boundingBoxCache.set(entityId, bounds);
          boundingBoxCount++;
        }
      } catch (bbError) {
        // Bounding box not available
      }
    }

    console.log(
      `[ConnectedSelection] Bounding box sources: model.getEntity=${method1Count}, viewer.getObjectBounds=${method2Count}, model.getObjectBounds=${method3Count}, computed=${method4Count}`
    );
    
    // #region agent log
    // H9: Log bounding box source distribution
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'connected-element-selection.service.ts:BBoxSources',message:'IndexBuild: BBox source distribution',data:{method1_getEntity:method1Count,method2_viewerGetObjectBounds:method2Count,method3_modelGetObjectBounds:method3Count,method4_computed:method4Count,total:boundingBoxCount},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H9'})}).catch(()=>{});
    // #endregion

    this.indexBuilt = true;
    const elapsed = Date.now() - startTime;
    const systemTemplateCount = this.systemTemplateCache.size;
    const systemCount = this.systemTemplateToEntities.size;
    const systemNameCount = this.systemNameCache.size;
    const uniqueSystemNameCount = this.systemNameToEntities.size;

    // Update stats signal
    const fabricationServiceCount = this.fabricationServiceCache.size;
    const connectorTypeCount = this.connectorTypeCache.size;
    const sizeCount = this.sizeCache.size;
    const groupNumberCount = this.groupNumberCache.size;
    const uniqueGroupNumberCount = this.groupNumberToEntities.size;
    const spoolTagCount = this.spoolTagCache.size;
    const uniqueSpoolTagCount = this.spoolTagToEntities.size;
    const elevationCount = this.elevationCache.size;
    
    // Count elements identified as fittings
    let fittingsCount = 0;
    for (const [, isFitting] of this.fittingCache) {
      if (isFitting) fittingsCount++;
    }
    
    // Count elements with connector endpoint data (for deterministic matching)
    const connectorEndpointsCount = this.connectorEndpointsCache.size;
    
    this._indexStats.set({
      totalEntities: this.validEntityIds.size,
      withConnections: foundCount,
      withBoundingBoxes: boundingBoxCount,
      withSystemTemplate: systemTemplateCount,
      uniqueSystems: systemCount,
      withFabricationService: fabricationServiceCount,
      withConnectorTypes: connectorTypeCount,
      withSizes: sizeCount,
      withGroupNumber: groupNumberCount,
      uniqueGroupNumbers: uniqueGroupNumberCount,
      fittingsCount,
      withConnectorEndpoints: connectorEndpointsCount,
      buildTimeMs: elapsed,
    });

    // Calculate model quality metrics
    this._calculateModelQuality(
      this.validEntityIds.size,
      foundCount,
      boundingBoxCount,
      systemTemplateCount
    );

    // Log system details for debugging
    if (systemCount > 0) {
      console.log(`[ConnectedSelection] System breakdown:`);
      for (const [systemId, entities] of this.systemTemplateToEntities) {
        const categories = new Set<string>();
        for (const entityId of entities) {
          const cat = this.categoryCache.get(entityId);
          if (cat) categories.add(cat);
        }
        console.log(`[ConnectedSelection]   System ...${systemId.slice(-8)}: ${entities.size} elements (${Array.from(categories).join(', ')})`);
      }
    }

    // Log property retrieval method statistics
    if (propsFromViewerGetObjProps > 0 || propsFromModelGetObjProps > 0) {
      console.log(
        `[ConnectedSelection] Property sources: model.getProperties=${propsFromModelGetProps}, viewer.getObjectProperties=${propsFromViewerGetObjProps}, model.getObjectProperties=${propsFromModelGetObjProps}, errors=${partialErrorCount}`
      );
    }
    
    console.log(
      `[ConnectedSelection] Index built: ${foundCount} indexed (${explicitConnectionCount} with explicit connections, ${syntheticIdCount} with synthetic IDs), ${boundingBoxCount} with bounding boxes, ${elevationCount} with elevation data, ${systemTemplateCount} with System Template (${systemCount} unique), ${systemNameCount} with System Name (${uniqueSystemNameCount} unique runs), ${groupNumberCount} with Group Number (${uniqueGroupNumberCount} unique), ${sizeCount} with sizes, indexed in ${elapsed}ms`
    );
    
    // Log connector endpoint matching availability (critical for deterministic duct matching)
    if (connectorEndpointsCount > 0) {
      console.log(`[ConnectedSelection] ✓ Connector endpoint matching: ${connectorEndpointsCount} elements with C1/C2 sizes - deterministic connector matching enabled`);
    }
    
    // Log System Name availability (critical for pipe selection)
    if (uniqueSystemNameCount > 0) {
      console.log(`[ConnectedSelection] ✓ System Name data available (${uniqueSystemNameCount} unique pipe runs) - will use Tier 0 System Name matching for pipes`);
    }
    
    // Log elevation data availability
    if (this.hasElevationData) {
      console.log(`[ConnectedSelection] ✓ Elevation data available - will use elevation-based adjacency matching`);
    }
    
    // Log Spool Tag detection results (for auto-populating assembly panel)
    if (uniqueSpoolTagCount > 0) {
      console.log(`[ConnectedSelection] ✓ Spool Tag data detected: ${spoolTagCount} elements across ${uniqueSpoolTagCount} unique spools - pre-existing assemblies will be auto-populated`);
    }
    
    // Log fitting detection results (critical for proper size filtering)
    if (fittingsCount > 0) {
      console.log(`[ConnectedSelection] ✓ Fitting detection: ${fittingsCount} fittings identified (Transitions, Elbows, etc.) - size filtering will properly exclude fittings`);
    }
    
    // Warn if no explicit connections were found (model relies entirely on spatial matching)
    if (explicitConnectionCount === 0 && foundCount > 0) {
      console.warn(
        `[ConnectedSelection] ⚠️ No explicit connection IDs found - selection will rely on Tier 2/3/4 spatial matching`
      );
    }
    
    if (this.isIfcModel) {
      console.log(`[ConnectedSelection] IFC model detected - will use extended tolerance (1500mm) for spatial matching`);
    }
    
    // #region agent log
    // H1, H2, H4: Log index build summary for hypothesis verification
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'connected-element-selection.service.ts:1437',message:'IndexBuild: Complete summary',data:{totalEntities:this.validEntityIds.size,withConnections:foundCount,withBoundingBoxes:boundingBoxCount,withSystemTemplate:systemTemplateCount,uniqueSystems:systemCount,withFabService:this.fabricationServiceCache.size,withConnectors:this.connectorTypeCache.size,withGroupNumber:groupNumberCount,uniqueGroupNumbers:uniqueGroupNumberCount,withSizes:sizeCount,buildTimeMs:elapsed,propSources:{modelGetProps:propsFromModelGetProps,viewerGetObjProps:propsFromViewerGetObjProps,modelGetObjProps:propsFromModelGetObjProps,errors:partialErrorCount}},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H1,H2,H4'})}).catch(()=>{});
    // #endregion
  }

  // ============================================
  // PRIVATE: TIER DETECTION
  // ============================================

  /**
   * Evaluate candidates using look-ahead scoring.
   * 
   * This method takes a list of candidates with their scores and evaluates each
   * by simulating one step ahead to see what connections they have.
   * 
   * @param candidates List of candidates with scores
   * @param selectedIds Currently selected element IDs
   * @param direction Growth direction
   * @param depth Current look-ahead depth (starts at 0)
   * @returns Best candidate after look-ahead evaluation
   */
  private async evaluateWithLookAhead(
    candidates: Array<{ elementId: string; score: number; tier: number }>,
    selectedIds: string[],
    direction: 'forward' | 'backward',
    depth: number = 0
  ): Promise<{ elementId: string; score: number; tier: number } | null> {
    const strategyConfig = this.configService.config().strategy;
    
    // If look-ahead is disabled or we've reached max depth, return best immediate candidate
    if (strategyConfig.lookAheadDepth === 0 || depth >= strategyConfig.lookAheadDepth) {
      return candidates.length > 0 
        ? candidates.reduce((best, curr) => curr.score > best.score ? curr : best)
        : null;
    }
    
    // If only one candidate, return it
    if (candidates.length <= 1) {
      return candidates[0] || null;
    }
    
    console.log(`[ConnectedSelection] [LookAhead] Evaluating ${candidates.length} candidates at depth ${depth}`);
    
    // Get top 3 candidates to evaluate
    const topCandidates = [...candidates]
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
    
    // Evaluate each candidate by checking what connections it has
    const evaluatedCandidates: Array<{ 
      elementId: string; 
      score: number; 
      tier: number; 
      lookAheadScore: number;
      totalScore: number;
    }> = [];
    
    for (const candidate of topCandidates) {
      // Simulate adding this candidate to selection
      const simulatedSelection = [...selectedIds, candidate.elementId];
      
      // Check what comes next from this candidate
      const nextResult = await this.getNextConnectedElements(
        simulatedSelection,
        direction
      );
      
      let lookAheadScore = 0;
      
      if (nextResult.elements.length > 0) {
        // Has connections - positive score
        // Higher tier (lower number) = better data quality
        lookAheadScore = nextResult.tier !== undefined 
          ? 100 - (nextResult.tier * 20)  // Tier 0 = 100, Tier 1 = 80, etc.
          : 50;
      } else {
        // Dead end - negative score
        lookAheadScore = -50;
      }
      
      // Combined score: original score + look-ahead weighted at 50%
      const totalScore = candidate.score + (lookAheadScore * 0.5);
      
      evaluatedCandidates.push({
        ...candidate,
        lookAheadScore,
        totalScore,
      });
      
      console.log(
        `[ConnectedSelection] [LookAhead]   ${candidate.elementId.split('-')[1]}: ` +
        `base=${candidate.score}, lookAhead=${lookAheadScore}, total=${totalScore.toFixed(0)}`
      );
    }
    
    // Return candidate with best total score
    const best = evaluatedCandidates.reduce((best, curr) => 
      curr.totalScore > best.totalScore ? curr : best
    );
    
    console.log(`[ConnectedSelection] [LookAhead] Selected: ${best.elementId.split('-')[1]} (score: ${best.totalScore.toFixed(0)})`);
    
    return {
      elementId: best.elementId,
      score: best.score,
      tier: best.tier,
    };
  }

  /**
   * Get the next connected element(s) in a specific direction
   */
  private async getNextConnectedElements(
    selectedIds: string[],
    direction: 'forward' | 'backward'
  ): Promise<{ elements: string[]; tier?: number }> {
    console.log(
      `[ConnectedSelection] Getting next connected elements (${direction}) from ${selectedIds.length} selected`
    );

    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) return { elements: [] };

    // Get the model for property queries
    const models = viewer.getModels?.() || [];
    const model = models.find((m: any) => {
      const id = m.modelId || m.id;
      return id && !id.includes('markup');
    });

    if (!model || !model.getProperties) {
      console.log('[ConnectedSelection] No model with getProperties available');
      return { elements: [] };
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

    if (!modelId || orderedEntityIds.length === 0) return { elements: [] };

    // Build index if not already built or if model changed
    if (!this.indexBuilt || this.indexModelId !== modelId) {
      if (this.indexModelId && this.indexModelId !== modelId) {
        console.log(
          `[ConnectedSelection] Model changed (${this.indexModelId} -> ${modelId}), rebuilding index...`
        );
        this.clearIndex();
      } else {
        console.log('[ConnectedSelection] Building connectivity index on first use...');
      }
      await this.buildIndex(model, modelId);
    }

    // Build set of selected unique IDs (fast from index)
    const selectedUniqueIds = new Set<string>();
    for (const entityId of selectedEntityIds) {
      const uniqueId = this.entityIdToUniqueId.get(entityId);
      if (uniqueId) {
        selectedUniqueIds.add(uniqueId);
      }
    }

    // Determine which elements to expand from based on direction
    const priorityOrder =
      direction === 'forward' ? [...orderedEntityIds].reverse() : orderedEntityIds;

    // Get tier configuration
    const tierConfig = this.configService.config().tiers;

    // TIER 0: System Name matching (PIPES ONLY)
    // This is the most reliable method for pipes - System Name identifies the specific run
    // Try this FIRST before other tiers for pipe domain elements
    for (const entityId of priorityOrder) {
      const result = await this.findConnectedBySystemName(
        entityId,
        selectedEntityIds,
        modelId,
        direction
      );
      if (result) {
        console.log(`[ConnectedSelection] [Tier 0] Found element via System Name`);
        return { elements: [result], tier: 0 };
      }
    }

    // Find the first unselected connection from priority elements
    for (const entityId of priorityOrder) {
      // Get connections from index (instant)
      const allConnections = this.connectionGraph.get(entityId) || [];
      const elementUniqueId = this.entityIdToUniqueId.get(entityId);

      console.log(
        `[ConnectedSelection] Entity ${entityId} (${elementUniqueId?.slice(-8) || 'unknown'}) has ${allConnections.length} connections`
      );
      
      // #region agent log
      // H12: Log Tier 1 connection lookup details
      fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'connected-element-selection.service.ts:Tier1Lookup',message:'Tier1: Connection lookup',data:{entityId,uniqueId:elementUniqueId?.slice(-12)||'unknown',connectionCount:allConnections.length,totalConnectionsInGraph:this.connectionGraph.size,hasFabService:this.fabricationServiceCache.has(entityId),hasSystemTemplate:this.systemTemplateCache.has(entityId)},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H12'})}).catch(()=>{});
      // #endregion

      // Find connections that aren't already selected
      const unselectedConnections = allConnections.filter(
        connId => !selectedUniqueIds.has(connId)
      );

      console.log(
        `[ConnectedSelection]   - Unselected connections: ${unselectedConnections.map(c => c.slice(-8)).join(', ') || 'none'}`
      );

      if (unselectedConnections.length > 0 && tierConfig.enableTier1) {
        // TIER 1: Found an element with unselected connections (if enabled)
        const targetUniqueId = unselectedConnections[0];
        const targetEntityId = this.uniqueIdToEntityId.get(targetUniqueId);

        if (targetEntityId !== undefined) {
          console.log(
            `[ConnectedSelection] [Tier 1] Found entity ${targetEntityId} via index (instant)`
          );
          return { elements: [`${modelId}-${targetEntityId}`], tier: 1 };
        }

        console.log(
          `[ConnectedSelection] [Tier 1] ⚠️ Unique ID not in index: ...${targetUniqueId.slice(-12)}`
        );
        console.log(`[ConnectedSelection] [Tier 2] Falling back to proximity detection...`);

        // TIER 2: Try proximity detection (if enabled)
        if (tierConfig.enableTier2) {
          const cachedConnections = this.parsedConnectionsCache.get(entityId);
          if (cachedConnections && cachedConnections.length > 0) {
            const proximityResult = await this.findConnectedByProximityFromCache(
              entityId,
              cachedConnections,
              this.domainCache.get(entityId) || DomainType.None,
              selectedEntityIds,
              modelId
            );

            if (proximityResult) {
              console.log(
                `[ConnectedSelection] [Tier 2] Found element via proximity: ${proximityResult}`
              );
              return { elements: [proximityResult], tier: 2 };
            }
          }
        }
      } else {
        // No explicit connections - try proximity detection (if enabled)
        if (tierConfig.enableTier2) {
          const cachedConnections = this.parsedConnectionsCache.get(entityId);
          if (cachedConnections && cachedConnections.length > 0) {
            console.log(`[ConnectedSelection] [Tier 2] No explicit connections, trying proximity...`);

            const proximityResult = await this.findConnectedByProximityFromCache(
              entityId,
              cachedConnections,
              this.domainCache.get(entityId) || DomainType.None,
              selectedEntityIds,
              modelId
            );

            if (proximityResult) {
              console.log(
                `[ConnectedSelection] [Tier 2] Found element via proximity: ${proximityResult}`
              );
              return { elements: [proximityResult], tier: 2 };
            }
          }
        }
      }
    }

    // TIER 4: System Template + Category + Spatial Proximity (if enabled)
    if (tierConfig.enableTier4) {
      console.log(`[ConnectedSelection] [Tier 4] Trying System Template matching...`);

      for (const entityId of priorityOrder) {
        const systemTemplateResult = await this.findAdjacentBySystemTemplate(
          entityId,
          selectedEntityIds,
          modelId,
          direction
        );

        if (systemTemplateResult) {
          console.log(
            `[ConnectedSelection] [Tier 4] Found element via System Template: ${systemTemplateResult}`
          );
          return { elements: [systemTemplateResult], tier: 4 };
        }
      }
    }

    // TIER 3: Bounding box fallback (if enabled)
    if (tierConfig.enableTier3) {
      console.log(`[ConnectedSelection] [Tier 3] Trying bounding box proximity fallback...`);

      for (const entityId of priorityOrder) {
        const boundingBoxResult = await this.findAdjacentByBoundingBox(
          entityId,
          selectedEntityIds,
          modelId,
          direction
        );

        if (boundingBoxResult) {
          console.log(
            `[ConnectedSelection] [Tier 3] Found element via bounding box: ${boundingBoxResult}`
          );
          // #region agent log
          // H3, H5: Log Tier 3 success
          fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'connected-element-selection.service.ts:Tier3Success',message:'Tier3: Match found',data:{sourceEntityId:entityId,foundElementId:boundingBoxResult,direction},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H3,H5'})}).catch(()=>{});
          // #endregion
          return { elements: [boundingBoxResult], tier: 3 };
        }
      }
    }

    // #region agent log
    // H1-H5: Log when all tiers exhausted
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'connected-element-selection.service.ts:AllTiersExhausted',message:'AllTiers: No match found',data:{direction,selectedCount:selectedEntityIds.size,priorityOrderCount:priorityOrder.length,tier1Enabled:tierConfig.enableTier1,tier2Enabled:tierConfig.enableTier2,tier3Enabled:tierConfig.enableTier3,tier4Enabled:tierConfig.enableTier4},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H1,H2,H3,H4,H5'})}).catch(()=>{});
    // #endregion
    
    console.log(
      `[ConnectedSelection] No connected elements found in ${direction} direction (all tiers exhausted)`
    );
    return { elements: [] };
  }

  /**
   * TIER 0: Find adjacent elements by System Name (PIPES ONLY)
   * 
   * System Name identifies a SPECIFIC pipe run (e.g., "V 138"), much more specific
   * than System Template which groups all pipes of the same type.
   * 
   * This tier only applies to pipe domain elements with System Name data.
   * Elements are ordered by elevation and we walk forward/backward through the chain.
   */
  private async findConnectedBySystemName(
    sourceEntityId: number,
    selectedEntityIds: Set<number>,
    modelId: string,
    direction: 'forward' | 'backward'
  ): Promise<string | null> {
    // Only apply to pipes
    const sourceDomain = this.domainCache.get(sourceEntityId);
    if (sourceDomain !== DomainType.Pipe) {
      return null;
    }

    const systemName = this.systemNameCache.get(sourceEntityId);
    if (!systemName) {
      return null;
    }

    const systemElements = this.systemNameToEntities.get(systemName);
    if (!systemElements || systemElements.size <= 1) {
      return null;
    }

    console.log(`[ConnectedSelection] [Tier 0] System Name "${systemName}" has ${systemElements.size} elements`);

    // Get all unselected elements in this system
    const unselectedElements: Array<{
      entityId: number;
      elevation: number;
      size: number | undefined;
    }> = [];

    for (const entityId of systemElements) {
      if (entityId === sourceEntityId || selectedEntityIds.has(entityId)) continue;
      
      const elevation = this.elevationCache.get(entityId);
      const middleElev = elevation?.middle ?? elevation?.bottom ?? 0;
      const size = this.sizeCache.get(entityId);
      
      unselectedElements.push({
        entityId,
        elevation: middleElev,
        size,
      });
    }

    if (unselectedElements.length === 0) {
      console.log(`[ConnectedSelection] [Tier 0] No unselected elements in system "${systemName}"`);
      return null;
    }

    // Get source elevation
    const sourceElevation = this.elevationCache.get(sourceEntityId);
    const sourceMiddleElev = sourceElevation?.middle ?? sourceElevation?.bottom ?? 0;
    const sourceSize = this.sizeCache.get(sourceEntityId);

    // Sort by elevation
    unselectedElements.sort((a, b) => a.elevation - b.elevation);

    // Find elements above and below source
    const elementsAbove = unselectedElements.filter(e => e.elevation > sourceMiddleElev);
    const elementsBelow = unselectedElements.filter(e => e.elevation < sourceMiddleElev);
    const elementsAtSameLevel = unselectedElements.filter(e => Math.abs(e.elevation - sourceMiddleElev) < 50);

    let bestCandidate: { entityId: number; elevation: number; size: number | undefined } | null = null;

    if (direction === 'forward') {
      // Forward: prefer elements above (going up the pipe)
      if (elementsAbove.length > 0) {
        // Get the closest one above
        bestCandidate = elementsAbove[0]; // Already sorted by elevation, first is closest above
      } else if (elementsAtSameLevel.length > 0) {
        // Same level - use entity ID proximity
        elementsAtSameLevel.sort((a, b) => Math.abs(a.entityId - sourceEntityId) - Math.abs(b.entityId - sourceEntityId));
        bestCandidate = elementsAtSameLevel[0];
      }
    } else {
      // Backward: prefer elements below (going down the pipe)
      if (elementsBelow.length > 0) {
        // Get the closest one below
        bestCandidate = elementsBelow[elementsBelow.length - 1]; // Last is closest below (highest among those below)
      } else if (elementsAtSameLevel.length > 0) {
        // Same level - use entity ID proximity
        elementsAtSameLevel.sort((a, b) => Math.abs(a.entityId - sourceEntityId) - Math.abs(b.entityId - sourceEntityId));
        bestCandidate = elementsAtSameLevel[0];
      }
    }

    if (bestCandidate) {
      // Prefer same-size elements (pipes connect to same-size or fittings)
      // If size differs and it's not a fitting, check if there's a better match
      if (sourceSize !== undefined && bestCandidate.size !== undefined) {
        const sizeDiff = Math.abs(sourceSize - bestCandidate.size);
        if (sizeDiff > 5) {
          // Size differs - look for a same-size alternative
          const sameDirection = direction === 'forward' ? elementsAbove : elementsBelow;
          const sameSizeCandidate = sameDirection.find(e => 
            e.size !== undefined && Math.abs(e.size - sourceSize!) < 5
          );
          if (sameSizeCandidate) {
            bestCandidate = sameSizeCandidate;
          }
        }
      }

      console.log(`[ConnectedSelection] [Tier 0] Found element ${bestCandidate.entityId} via System Name "${systemName}" (elev: ${bestCandidate.elevation.toFixed(0)}, size: ${bestCandidate.size || 'unknown'})`);
      return `${modelId}-${bestCandidate.entityId}`;
    }

    return null;
  }

  /**
   * TIER 4: Find adjacent elements by System Template + Spatial Proximity
   * Now with fallback for elements without bounding boxes
   */
  private async findAdjacentBySystemTemplate(
    sourceEntityId: number,
    selectedEntityIds: Set<number>,
    modelId: string,
    direction: 'forward' | 'backward'
  ): Promise<string | null> {
    const sourceSystemTemplate = this.systemTemplateCache.get(sourceEntityId);
    
    // #region agent log
    // H4: Log System Template lookup
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'connected-element-selection.service.ts:Tier4Start',message:'Tier4: SystemTemplate lookup',data:{sourceEntityId,sourceSystemTemplate:sourceSystemTemplate||'MISSING',totalSystemTemplates:this.systemTemplateCache.size,direction},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H4'})}).catch(()=>{});
    // #endregion
    
    // Check for Group Number as fallback when no System Template
    const sourceGroupNumber = this.groupNumberCache.get(sourceEntityId);
    
    if (!sourceSystemTemplate && !sourceGroupNumber) {
      console.log(`[ConnectedSelection] [Tier 4] No System Template or Group Number for entity ${sourceEntityId}`);
      return null;
    }
    
    if (!sourceSystemTemplate) {
      console.log(`[ConnectedSelection] [Tier 4] No System Template for entity ${sourceEntityId}, will try Group Number: ${sourceGroupNumber}`);
    }

    const sourceServiceType = this.serviceTypeCache.get(sourceEntityId);
    const sourceCategory = this.categoryCache.get(sourceEntityId);

    // Combine System Template AND Group Number entities
    // Some elements may have one but not the other, so we need the union
    const systemEntities = new Set<number>();
    let matchingInfo = '';
    
    // Add entities from System Template
    if (sourceSystemTemplate) {
      const templateEntities = this.systemTemplateToEntities.get(sourceSystemTemplate);
      if (templateEntities) {
        for (const id of templateEntities) {
          systemEntities.add(id);
        }
        matchingInfo += `SystemTemplate(${templateEntities.size})`;
      }
    }
    
    // Add entities from Group Number (UNION, not fallback)
    // This is critical because some elements may have Group Number but not System Template
    if (sourceGroupNumber) {
      const groupEntities = this.groupNumberToEntities.get(sourceGroupNumber);
      if (groupEntities) {
        const beforeCount = systemEntities.size;
        for (const id of groupEntities) {
          systemEntities.add(id);
        }
        const addedFromGroup = systemEntities.size - beforeCount;
        if (addedFromGroup > 0) {
          matchingInfo += (matchingInfo ? ' + ' : '') + `GroupNumber(+${addedFromGroup})`;
        }
      }
    }
    
    if (systemEntities.size <= 1) {
      console.log(
        `[ConnectedSelection] [Tier 4] No other entities found (SystemTemplate: ${sourceSystemTemplate ? sourceSystemTemplate.slice(-8) : 'none'}, GroupNumber: ${sourceGroupNumber || 'none'})`
      );
      return null;
    }

    console.log(
      `[ConnectedSelection] [Tier 4] Searching in ${matchingInfo} (${systemEntities.size} total elements, Category: ${sourceCategory || 'unknown'}, Service Type: ${sourceServiceType || 'any'})`
    );

    let sourceBBox = this.boundingBoxCache.get(sourceEntityId);
    if (!sourceBBox) {
      sourceBBox = await this.getBoundingBoxOnDemand(modelId, sourceEntityId);
      if (sourceBBox) {
        this.boundingBoxCache.set(sourceEntityId, sourceBBox);
      }
    }

    // Get source connection points for fallback matching
    const sourceConnections = this.parsedConnectionsCache.get(sourceEntityId) || [];
    const sourceOpenConnPoints = sourceConnections
      .filter(c => c.point && (!c.connectedId || selectedEntityIds.has(this.uniqueIdToEntityId.get(c.connectedId) ?? -1)))
      .map(c => c.point!)
      .filter(p => p !== null);

    // Get chain direction for better direction scoring
    // If no chain direction (single element), use element's axis direction
    let currentDirection = this.getChainDirection();
    // Use fittingCache for accurate fitting detection (handles MEP Fabrication Ductwork correctly)
    const sourceIsFitting = this.fittingCache.get(sourceEntityId) ?? 
                            (sourceCategory?.toLowerCase().includes('fitting') ?? false);
    
    if (!currentDirection) {
      // For single element, infer direction from element shape
      currentDirection = this.getElementAxisDirection(sourceEntityId);
    }
    
    if (currentDirection) {
      console.log(`[ConnectedSelection] [Tier 4] Direction vector: (${currentDirection.x.toFixed(2)}, ${currentDirection.y.toFixed(2)}, ${currentDirection.z.toFixed(2)})`);
    } else {
      console.log(`[ConnectedSelection] [Tier 4] No direction vector available`);
    }
    
    console.log(`[ConnectedSelection] [Tier 4] Source is fitting: ${sourceIsFitting}, will prioritize fittings: ${!sourceIsFitting}`);
    
    // Log elevation data availability
    const srcElevation = this.elevationCache.get(sourceEntityId);
    if (this.hasElevationData && srcElevation) {
      console.log(`[ConnectedSelection] [Tier 4] ✓ Elevation matching enabled - Source: bottom=${srcElevation.bottom.toFixed(0)}, top=${srcElevation.top.toFixed(0)}, middle=${srcElevation.middle.toFixed(0)}`);
    }

    // Get source center for direction calculations
    const sourceCenter = sourceBBox ? {
      x: (sourceBBox.min.x + sourceBBox.max.x) / 2,
      y: (sourceBBox.min.y + sourceBBox.max.y) / 2,
      z: (sourceBBox.min.z + sourceBBox.max.z) / 2,
    } : null;

    // Get tolerance and scoring weights from config
    const config = this.configService.config();
    const baseTolerance = config.tolerances.tier4Strict;
    const scoring = config.scoring;
    
    // DOMAIN-AWARE tolerance:
    // - Electrical: Use larger tolerances (1500mm for IFC) - conduits have larger gaps
    // - Pipes: Use strict tolerances (100mm) - need precise matching
    const sourceDomain = this.domainCache.get(sourceEntityId);
    const isElectrical = sourceDomain === DomainType.Electrical || 
                         sourceCategory?.toLowerCase().includes('conduit');
    
    let strictTolerance: number;
    if (isElectrical) {
      // Electrical ALWAYS gets larger tolerance (conduits have larger gaps)
      // This applies to both IFC and TRB models
      strictTolerance = Math.max(baseTolerance, 1500);
    } else if (this.isIfcModel) {
      // Pipes in IFC: strict tolerance to avoid matching across building
      strictTolerance = Math.min(baseTolerance, 100);
    } else {
      // Pipes in TRB: use config tolerance
      strictTolerance = baseTolerance;
    }
    
    console.log(`[ConnectedSelection] [Tier 4] Domain: ${sourceDomain || 'unknown'}, isElectrical: ${isElectrical}, tolerance: ${strictTolerance}mm (model: ${this.isIfcModel ? 'IFC' : 'TRB'})`);
    
    // When system has too many elements AND it's not electrical, Tier 4 needs extra caution
    const systemTooLarge = systemEntities.size > 200;
    if (systemTooLarge && !isElectrical) {
      console.log(`[ConnectedSelection] [Tier 4] ⚠️ System has ${systemEntities.size} elements - using STRICT proximity matching only`);
    }
    
    let bestMatch: {
      entityId: number;
      distance: number;
      score: number;
      category: string | undefined;
      matchType: 'bbox' | 'connpoint' | 'system-only' | 'alternating';
    } | null = null;
    let checkedCount = 0;
    let withinToleranceCount = 0;
    let noBBoxCount = 0;

    // Collect all candidates with their scores for better logging and comparison
    const candidates: Array<{
      entityId: number;
      distance: number;
      score: number;
      category: string | undefined;
      isFitting: boolean;
      relativePosition: string;
      matchType: 'bbox' | 'connpoint' | 'system-only' | 'alternating';
    }> = [];

    // Get source elevation data for elevation-based matching
    const sourceElevation = this.elevationCache.get(sourceEntityId);
    // Elevation tolerance needs to be generous because:
    // - Fitting "Elevation from Level" may represent center point, not connection point
    // - Pipe elevations may have slight offsets from fitting connection points
    const elevationTolerance = 150; // 150mm tolerance for elevation matching
    
    for (const candidateId of systemEntities) {
      if (candidateId === sourceEntityId || selectedEntityIds.has(candidateId)) continue;

      const candidateCategory = this.categoryCache.get(candidateId);
      const candidateServiceType = this.serviceTypeCache.get(candidateId);
      // Use fittingCache for accurate fitting detection (handles MEP Fabrication Ductwork correctly)
      const isFitting = this.fittingCache.get(candidateId) ?? 
                        (candidateCategory?.toLowerCase().includes('fitting') ?? false);
      
      // ELEVATION-BASED MATCHING (for IFC/Revit models)
      // CRITICAL: Elevation alone is NOT sufficient - elements can have matching elevations
      // but be on opposite sides of the building. We need BOTH:
      // 1. Elevation match (top-to-bottom, bottom-to-top, or middle-match)
      // 2. Horizontal (X/Y) proximity via bounding box overlap/adjacency
      if (this.hasElevationData && sourceElevation && sourceBBox) {
        const candidateElevation = this.elevationCache.get(candidateId);
        let candidateBBoxForElevation = this.boundingBoxCache.get(candidateId);
        
        if (candidateElevation && candidateBBoxForElevation) {
          let elevationMatch = false;
          let matchType: 'top-to-bottom' | 'bottom-to-top' | 'middle-match' | null = null;
          let elevationDiff = Infinity;
          
          // Check top-to-bottom connection (source top -> candidate bottom)
          const topToBottomDiff = Math.abs(sourceElevation.top - candidateElevation.bottom);
          if (topToBottomDiff <= elevationTolerance) {
            elevationMatch = true;
            matchType = 'top-to-bottom';
            elevationDiff = topToBottomDiff;
          }
          
          // Check bottom-to-top connection (source bottom -> candidate top)
          const bottomToTopDiff = Math.abs(sourceElevation.bottom - candidateElevation.top);
          if (bottomToTopDiff <= elevationTolerance && bottomToTopDiff < elevationDiff) {
            elevationMatch = true;
            matchType = 'bottom-to-top';
            elevationDiff = bottomToTopDiff;
          }
          
          // Check middle elevation match (horizontal pipes at same level)
          const middleDiff = Math.abs(sourceElevation.middle - candidateElevation.middle);
          // Only use middle match if the elements share the same middle elevation
          // but have DIFFERENT top/bottom (i.e., they're at the same horizontal level)
          if (middleDiff <= elevationTolerance && !elevationMatch) {
            // Additional check: make sure it's not the same pipe (check different top/bottom)
            const topDiff = Math.abs(sourceElevation.top - candidateElevation.top);
            const bottomDiff = Math.abs(sourceElevation.bottom - candidateElevation.bottom);
            if (topDiff > elevationTolerance || bottomDiff > elevationTolerance) {
              elevationMatch = true;
              matchType = 'middle-match';
              elevationDiff = middleDiff;
            }
          }
          
          if (elevationMatch && matchType) {
            // CRITICAL: Check horizontal (X/Y) proximity
            // Elements with matching elevations must also be spatially close in X/Y
            // to actually be connected (not just at the same floor level)
            // Use VERY strict tolerance - pipes must be nearly touching
            const horizontalProximityTolerance = 50; // 50mm max horizontal gap
            
            // Calculate X/Y distance between bounding box centers
            const sourceCenterX = (sourceBBox.min.x + sourceBBox.max.x) / 2;
            const sourceCenterY = (sourceBBox.min.y + sourceBBox.max.y) / 2;
            const candCenterX = (candidateBBoxForElevation.min.x + candidateBBoxForElevation.max.x) / 2;
            const candCenterY = (candidateBBoxForElevation.min.y + candidateBBoxForElevation.max.y) / 2;
            
            const horizontalDist = Math.sqrt(
              Math.pow(candCenterX - sourceCenterX, 2) + 
              Math.pow(candCenterY - sourceCenterY, 2)
            );
            
            // Check if bounding boxes ACTUALLY overlap or touch in X/Y plane
            // (not just within tolerance - must be touching)
            const xGap = Math.max(0, 
              Math.max(sourceBBox.min.x, candidateBBoxForElevation.min.x) - 
              Math.min(sourceBBox.max.x, candidateBBoxForElevation.max.x)
            );
            const yGap = Math.max(0,
              Math.max(sourceBBox.min.y, candidateBBoxForElevation.min.y) - 
              Math.min(sourceBBox.max.y, candidateBBoxForElevation.max.y)
            );
            
            // Elements must overlap or have minimal gap
            const hasHorizontalProximity = xGap <= horizontalProximityTolerance && yGap <= horizontalProximityTolerance;
            
            // Skip if not horizontally proximate (elements are far apart in X/Y)
            if (!hasHorizontalProximity) {
              // Log why we're skipping this candidate (only for very close elevation matches)
              if (elevationDiff < 10) {
                console.log(`[ConnectedSelection] [Tier 4] Elevation match REJECTED (X/Y gap too large): entity ${candidateId}, elev diff=${elevationDiff.toFixed(1)}mm, X gap=${xGap.toFixed(0)}mm, Y gap=${yGap.toFixed(0)}mm`);
              }
              continue; // Skip this candidate - elevation matches but not spatially close
            }
            
            // ENTITY ID PROXIMITY CHECK
            // Elements with close entity IDs were typically created together and are adjacent
            // For electrical: be more permissive (entity ID correlation works well)
            // For pipes: be strict (entity IDs don't correlate as well)
            const entityIdDist = Math.abs(candidateId - sourceEntityId);
            const entityIdThreshold = isElectrical ? 100 : 30;
            const hasCloseEntityId = entityIdDist <= entityIdThreshold;
            
            // When system is too large AND it's NOT electrical, REQUIRE close entity IDs
            // Electrical systems work well with System Template + entity ID heuristics
            if (systemTooLarge && !isElectrical && !hasCloseEntityId) {
              continue; // Skip - too far in entity ID space (pipes only)
            }
            
            // Calculate score based on elevation match
            let score = scoring.baseScoreTier4; // Base score only (removed +200 bonus)
            score -= elevationDiff * 2; // Penalty for imprecise match
            
            // ENTITY ID PROXIMITY is the STRONGEST signal
            // Close entity IDs = likely adjacent elements
            if (entityIdDist <= 5) {
              score += 300; // Very close - almost certainly adjacent
            } else if (entityIdDist <= 15) {
              score += 200; // Close - likely adjacent
            } else if (entityIdDist <= 30) {
              score += 100; // Moderately close
            } else {
              score -= 100; // Far apart in entity ID space - penalty
            }
            
            // Direction preference based on match type
            if (direction === 'forward' && matchType === 'top-to-bottom') {
              score += scoring.directionPreference * 2;
            } else if (direction === 'backward' && matchType === 'bottom-to-top') {
              score += scoring.directionPreference * 2;
            } else if (direction === 'forward' && matchType === 'bottom-to-top') {
              score -= scoring.directionPreference; // Wrong direction
            } else if (direction === 'backward' && matchType === 'top-to-bottom') {
              score -= scoring.directionPreference; // Wrong direction
            }
            
            // Category compatibility bonus
            if (this.categoriesAreCompatible(sourceCategory || '', candidateCategory || '')) {
              score += scoring.categoryCompatible;
            }
            
            // Size matching - CRITICAL for pipes
            // Different pipe sizes almost never directly connect (except via reducer fittings)
            const sourceSize = this.sizeCache.get(sourceEntityId);
            const candidateSize = this.sizeCache.get(candidateId);
            if (sourceSize !== undefined && candidateSize !== undefined) {
              const sizeDiff = Math.abs(sourceSize - candidateSize);
              if (sizeDiff < 1) {
                score += scoring.sizeMatchExact * 3; // Same size - CRITICAL bonus
              } else if (sizeDiff < 5) {
                score += scoring.sizeMatchClose; // Very close sizes
              } else {
                // ANY size difference is suspicious - pipes connect to same-size or fittings
                score -= 200; // Heavy penalty for different sizes
                
                // If not a fitting and sizes don't match, this is very unlikely to be connected
                if (!isFitting) {
                  continue; // Skip - pipes of different sizes don't directly connect
                }
              }
            }
            
            // Log elevation match details
            console.log(`[ConnectedSelection] [Tier 4] Elevation match: entity ${candidateId} via ${matchType} (elev=${elevationDiff.toFixed(1)}mm, entityIdDist=${entityIdDist}, score=${score.toFixed(0)})`);
            
            candidates.push({
              entityId: candidateId,
              distance: elevationDiff,
              score,
              category: candidateCategory,
              isFitting,
              relativePosition: matchType === 'top-to-bottom' ? 'after' : matchType === 'bottom-to-top' ? 'before' : 'unknown',
              matchType: 'connpoint', // Use 'connpoint' to indicate precise matching
            });
            
            if (!bestMatch || score > bestMatch.score) {
              bestMatch = { entityId: candidateId, distance: elevationDiff, score, category: candidateCategory, matchType: 'connpoint' };
            }
            
            continue; // Skip other matching methods for this candidate
          }
        }
      }

      let candidateBBox = this.boundingBoxCache.get(candidateId);
      if (!candidateBBox) {
        candidateBBox = await this.getBoundingBoxOnDemand(modelId, candidateId);
        if (candidateBBox) {
          this.boundingBoxCache.set(candidateId, candidateBBox);
        }
      }

      // Track candidates without bounding boxes
      if (!candidateBBox) {
        noBBoxCount++;
        
        // FALLBACK 1: Try connection point matching for elements without bounding boxes
        if (sourceOpenConnPoints.length > 0) {
          const candidateConnections = this.parsedConnectionsCache.get(candidateId) || [];
          const candidateConnPoints = candidateConnections
            .map(c => c.point)
            .filter((p): p is XYZ => p !== null);
          
          // Check if any connection points are close
          for (const srcPoint of sourceOpenConnPoints) {
            for (const candPoint of candidateConnPoints) {
              const dist = this.distance3D(srcPoint, candPoint);
              if (dist <= config.tolerances.tier2Proximity) {
                // Found via connection point!
                let score = scoring.baseScoreTier4 - dist * scoring.distancePenaltyFactor;
                
                if (this.categoriesAreCompatible(sourceCategory || '', candidateCategory || '')) {
                  score += scoring.categoryCompatible;
                  
                  // Apply same MEP structural logic as bounding box matching
                  if (isFitting && !sourceIsFitting) {
                    score += scoring.isFittingBonus * 5;
                  } else if (isFitting) {
                    score += scoring.isFittingBonus * 2;
                  } else if (!isFitting && !sourceIsFitting) {
                    score -= scoring.isFittingBonus * 3;
                  }
                }
                
                if (sourceServiceType && candidateServiceType && sourceServiceType === candidateServiceType) {
                  score += scoring.serviceTypeMatch;
                }
                
                candidates.push({
                  entityId: candidateId,
                  distance: dist,
                  score,
                  category: candidateCategory,
                  isFitting,
                  relativePosition: 'unknown',
                  matchType: 'connpoint',
                });
                
                if (!bestMatch || score > bestMatch.score) {
                  bestMatch = { entityId: candidateId, distance: dist, score, category: candidateCategory, matchType: 'connpoint' };
                }
                break;
              }
            }
          }
        }
        
        // FALLBACK 2: If it's a fitting in the same system, include with score based on alternating pattern
        // Note: We reduce the score since we have no spatial data to confirm adjacency
        // DISABLED FOR ELECTRICAL: Entity ID proximity doesn't correlate with physical proximity
        if (!isElectrical && isFitting && this.categoriesAreCompatible(sourceCategory || '', candidateCategory || '')) {
          // Start with a base score
          let fallbackScore = scoring.baseScoreTier4 * 0.5;
          
          // ALTERNATING PATTERN ENFORCEMENT:
          // When source is NOT a fitting (conduit), a fitting candidate is expected - give bonus
          // When source IS a fitting, another fitting is NOT expected - heavily penalize
          if (!sourceIsFitting) {
            // Conduit -> Fitting: This is the expected pattern
            fallbackScore += scoring.isFittingBonus * 3;
          } else {
            // Fitting -> Fitting: This breaks the alternating pattern
            // HEAVILY PENALIZE to encourage selecting a conduit instead
            fallbackScore -= scoring.isFittingBonus * 2;
          }
          
          // Entity ID proximity bonus - but only if it's a valid alternating transition
          const entityIdDistance = Math.abs(candidateId - sourceEntityId);
          if (entityIdDistance <= 50 && !sourceIsFitting) {
            // Strong bonus for very close entity IDs ONLY for conduit->fitting
            const idProximityBonus = Math.max(0, 100 - entityIdDistance * 2);
            fallbackScore += idProximityBonus;
          }
          
          // Only add if we don't already have this candidate from connpoint matching
          // AND only if the score is positive (don't add heavily penalized candidates)
          if (!candidates.some(c => c.entityId === candidateId) && fallbackScore > 0) {
            candidates.push({
              entityId: candidateId,
              distance: strictTolerance, // Assume at tolerance
              score: fallbackScore,
              category: candidateCategory,
              isFitting,
              relativePosition: 'unknown',
              matchType: 'system-only',
            });
            
            if (!bestMatch || fallbackScore > bestMatch.score) {
              bestMatch = { entityId: candidateId, distance: strictTolerance, score: fallbackScore, category: candidateCategory, matchType: 'system-only' };
            }
          }
        }
        
        continue;
      }
      
      checkedCount++;
      
      // Check if both elements have computed bounding boxes (fake X/Y, real Z)
      const sourceIsComputed = this.computedBoundingBoxes.has(sourceEntityId);
      const candidateIsComputed = this.computedBoundingBoxes.has(candidateId);
      
      // FALLBACK 3: When matching via Group Number only (no System Template) with computed bboxes
      // DISABLED FOR ELECTRICAL: Entity ID proximity doesn't correlate with physical proximity
      // in electrical models. This fallback causes jumps to random parts of the model.
      // Only enable for pipe/duct domains where entity IDs tend to follow physical layout.
      if (!sourceSystemTemplate && sourceGroupNumber && sourceIsComputed && candidateIsComputed) {
        // For electrical: Skip this fallback entirely - entity IDs don't correlate with physical layout
        if (isElectrical) {
          continue; // Don't use entity ID fallback for electrical
        }
        
        const entityIdDistance = Math.abs(candidateId - sourceEntityId);
        const sourceSize = this.sizeCache.get(sourceEntityId);
        const candidateSize = this.sizeCache.get(candidateId);
        
        // Only consider candidates with VERY close entity IDs (within 5) for non-electrical
        // Reduced from 20 to be more conservative
        if (entityIdDistance <= 5) {
          let score = scoring.baseScoreTier4 * 0.6; // Reduced base for this fallback
          
          // Entity ID proximity is THE primary signal
          const idProximityBonus = Math.max(0, 200 - entityIdDistance * 30);
          score += idProximityBonus;
          
          // Size matching bonus (critical for pipes/conduits)
          if (sourceSize !== undefined && candidateSize !== undefined) {
            const sizeDiff = Math.abs(sourceSize - candidateSize);
            if (sizeDiff < 1) {
              score += scoring.sizeMatchExact * 2; // Double weight
            } else if (sizeDiff < 10) {
              score += scoring.sizeMatchClose;
            } else if (sizeDiff > 50) {
              score -= 50; // Penalize very different sizes
            }
          }
          
          // Category compatibility
          if (this.categoriesAreCompatible(sourceCategory || '', candidateCategory || '')) {
            score += scoring.categoryCompatible;
            
            // MEP alternating pattern
            if (isFitting && !sourceIsFitting) {
              score += scoring.isFittingBonus * 3;
            } else if (!isFitting && sourceIsFitting) {
              score += scoring.isFittingBonus * 3;
            } else if (isFitting && sourceIsFitting) {
              score -= scoring.isFittingBonus;
            } else if (!isFitting && !sourceIsFitting) {
              score -= scoring.isFittingBonus * 2;
            }
          }
          
          candidates.push({
            entityId: candidateId,
            distance: entityIdDistance,
            score,
            category: candidateCategory,
            isFitting,
            relativePosition: 'unknown',
            matchType: 'system-only', // Using system-only since we're relying on group membership + entity ID
          });
          
          if (!bestMatch || score > bestMatch.score) {
            bestMatch = { entityId: candidateId, distance: entityIdDistance, score, category: candidateCategory, matchType: 'system-only' };
          }
        }
        
        continue; // Skip normal bbox adjacency check since both are computed
      }

      // Normal bounding box adjacency check
      // IMPORTANT: When source has no bbox but candidate does, use entity ID proximity + alternating pattern
      if (!sourceBBox) {
        // Source has no bbox - can't do traditional bbox comparison
        // BUT we can still consider candidates with bbox using alternative matching
        
        // ALTERNATING PATTERN: After selecting a fitting, we should select a conduit (non-fitting)
        // If source is fitting and candidate is non-fitting, this is the expected pattern
        const shouldConsiderForAlternating = sourceIsFitting && !isFitting;
        
        if (shouldConsiderForAlternating) {
          // Use entity ID proximity as a spatial proxy
          const entityIdDistance = Math.abs(candidateId - sourceEntityId);
          
          // STRICT: Only consider very close entity IDs for alternating matching
          // Large entity ID distances almost always mean different parts of the model
          // For electrical, be slightly more permissive but still strict
          const maxAlternatingDistance = isElectrical ? 20 : 10;
          if (entityIdDistance > maxAlternatingDistance) {
            continue; // Skip - too far in entity ID space for alternating match
          }
          
          // Calculate a score based on entity ID proximity and alternating pattern
          let score = scoring.baseScoreTier4 * 0.7; // Reduced base since we're using proxy matching
          
          // Strong bonus for alternating pattern (fitting -> conduit)
          score += scoring.isFittingBonus * 3;
          
          // Entity ID proximity bonus (larger weight since we don't have bbox adjacency)
          const idProximityBonus = Math.max(0, 150 - entityIdDistance * 5);
          score += idProximityBonus;
          
          // Service type match bonus
          if (sourceServiceType && candidateServiceType && sourceServiceType === candidateServiceType) {
            score += scoring.serviceTypeMatch;
          }
          
          candidates.push({
            entityId: candidateId,
            distance: entityIdDistance, // Use entity ID distance as a proxy for spatial distance
            score,
            category: candidateCategory,
            isFitting,
            relativePosition: 'unknown',
            matchType: 'alternating',
          });
          
          if (!bestMatch || score > bestMatch.score) {
            bestMatch = { entityId: candidateId, distance: entityIdDistance, score, category: candidateCategory, matchType: 'alternating' };
          }
        }
        
        continue;
      }
      
      // CRITICAL: For computed bboxes, skip Tier 4 normal bbox matching entirely
      // Computed bboxes have fake X/Y coordinates, making checkBoundingBoxAdjacency unreliable
      // These elements should be handled by Tier 3 which has proper Z-only matching with entity ID limits
      if (sourceIsComputed && candidateIsComputed) {
        continue; // Skip to Tier 3 for proper computed bbox handling
      }
      
      const adjacency = this.checkBoundingBoxAdjacency(sourceBBox, candidateBBox, strictTolerance);

      if (adjacency.isAdjacent) {
        withinToleranceCount++;

        // Use configurable scoring weights
        let score = scoring.baseScoreTier4 - adjacency.minDistance * adjacency.minDistance * scoring.distancePenaltyFactor;

        if (sourceCategory && candidateCategory) {
          if (this.categoriesAreCompatible(sourceCategory, candidateCategory)) {
            score += scoring.categoryCompatible;
            
            // MEP STRUCTURAL LOGIC - ALTERNATING PATTERN:
            // In MEP systems, conduits/pipes connect THROUGH fittings, not directly to each other.
            // Expected pattern: Conduit -> Fitting -> Conduit -> Fitting -> ...
            if (isFitting && !sourceIsFitting) {
              // Conduit -> Fitting: This is the expected pattern
              score += scoring.isFittingBonus * 5;
            } else if (!isFitting && sourceIsFitting) {
              // Fitting -> Conduit: This is ALSO expected (completing the alternating pattern)
              // HUGE bonus to encourage selecting conduits after fittings
              score += scoring.isFittingBonus * 5;
            } else if (isFitting && sourceIsFitting) {
              // Fitting -> Fitting: Breaks the alternating pattern
              // Apply significant PENALTY
              score -= scoring.isFittingBonus * 2;
            } else if (!isFitting && !sourceIsFitting) {
              // Conduit -> Conduit: Breaks the alternating pattern
              // Apply significant PENALTY (conduits should connect via fittings)
              score -= scoring.isFittingBonus * 3;
            }
          }
        }

        if (sourceServiceType && candidateServiceType && sourceServiceType === candidateServiceType) {
          score += scoring.serviceTypeMatch;
        }

        // Direction preference - use currentDirection (chain or element axis)
        let inGrowthDirection = false;
        if (sourceCenter && currentDirection) {
          const candidateCenter = {
            x: (candidateBBox.min.x + candidateBBox.max.x) / 2,
            y: (candidateBBox.min.y + candidateBBox.max.y) / 2,
            z: (candidateBBox.min.z + candidateBBox.max.z) / 2,
          };
          inGrowthDirection = this.isInGrowthDirection(sourceCenter, candidateCenter, direction, currentDirection);
          
          // Apply strong directional bonus/penalty
          if (inGrowthDirection) {
            score += scoring.directionPreference * 2;
          } else {
            score -= scoring.directionPreference * 2;
          }
          
          // NEW: Collinearity scoring - prefer elements aligned with chain direction
          const collinearity = this.calculateCollinearityScore(
            sourceCenter,
            candidateCenter,
            currentDirection,
            isFitting
          );
          score += collinearity.score;
        } else {
          // Fallback to bbox relative position - apply weak adjustment
          inGrowthDirection = (direction === 'forward' && adjacency.relativePosition === 'after') ||
                              (direction === 'backward' && adjacency.relativePosition === 'before');
          if (inGrowthDirection) {
            score += scoring.directionPreference;
          } else {
            score -= scoring.directionPreference * 0.5;
          }
        }
        
        // Add entity ID proximity bonus for tiebreaking
        // Elements with nearby entity IDs are often spatially related
        const entityIdDistance = Math.abs(candidateId - sourceEntityId);
        if (entityIdDistance <= 50) {
          // Moderate bonus for close entity IDs (less than system-only since we have bbox data)
          const idProximityBonus = Math.max(0, 50 - entityIdDistance);
          score += idProximityBonus;
        }
        
        // NEW: Shape classification scoring
        // Classify elements by bounding box geometry and score based on expected patterns
        const sourceBBoxForShape = this.boundingBoxCache.get(sourceEntityId);
        if (sourceBBoxForShape && candidateBBox) {
          const sourceShape = this.classifyElementShape(sourceBBoxForShape);
          const candidateShape = this.classifyElementShape(candidateBBox);
          
          // Check if there's a direction change based on collinearity
          const hasDirectionChange = currentDirection && sourceCenter ? (() => {
            const candCenter = {
              x: (candidateBBox.min.x + candidateBBox.max.x) / 2,
              y: (candidateBBox.min.y + candidateBBox.max.y) / 2,
              z: (candidateBBox.min.z + candidateBBox.max.z) / 2,
            };
            const collinearity = this.calculateCollinearityScore(sourceCenter, candCenter, currentDirection, isFitting);
            return collinearity.alignment < 0.5;
          })() : false;
          
          const shapeScore = this.calculateShapeMatchScore(sourceShape, candidateShape, hasDirectionChange);
          score += shapeScore.score;
        }

        candidates.push({
          entityId: candidateId,
          distance: adjacency.minDistance,
          score,
          category: candidateCategory,
          isFitting,
          relativePosition: adjacency.relativePosition,
          matchType: 'bbox',
        });

        if (!bestMatch || score > bestMatch.score) {
          bestMatch = { entityId: candidateId, distance: adjacency.minDistance, score, category: candidateCategory, matchType: 'bbox' };
        }
      }
    }

    // Log all candidates for debugging
    if (candidates.length > 0) {
      console.log(`[ConnectedSelection] [Tier 4] Candidate comparison (direction: ${direction}):`);
      candidates
        .sort((a, b) => b.score - a.score)
        .forEach((c, i) => {
          console.log(
            `[ConnectedSelection] [Tier 4]   ${i + 1}. Entity ${c.entityId}: score=${c.score.toFixed(0)}, dist=${c.distance.toFixed(2)}, cat=${c.category || 'unknown'}, fitting=${c.isFitting}, pos=${c.relativePosition}, type=${c.matchType}`
          );
        });
    }

    console.log(
      `[ConnectedSelection] [Tier 4] Checked ${checkedCount} with bbox, ${noBBoxCount} without bbox, ${withinToleranceCount} within ${strictTolerance} units`
    );

    if (bestMatch) {
      console.log(
        `[ConnectedSelection] [Tier 4] Found system-adjacent element ${bestMatch.entityId} (category: ${bestMatch.category || 'unknown'}, distance: ${bestMatch.distance.toFixed(2)}, score: ${bestMatch.score.toFixed(0)}, match: ${bestMatch.matchType})`
      );
      return `${modelId}-${bestMatch.entityId}`;
    }

    return null;
  }

  /**
   * TIER 3: Find adjacent elements by bounding box proximity
   */
  private async findAdjacentByBoundingBox(
    sourceEntityId: number,
    selectedEntityIds: Set<number>,
    modelId: string,
    direction: 'forward' | 'backward'
  ): Promise<string | null> {
    let sourceBBox = this.boundingBoxCache.get(sourceEntityId);
    if (!sourceBBox) {
      console.log(
        `[ConnectedSelection] [Tier 3] Fetching bounding box for entity ${sourceEntityId} on-demand...`
      );
      sourceBBox = await this.getBoundingBoxOnDemand(modelId, sourceEntityId);
      if (sourceBBox) {
        this.boundingBoxCache.set(sourceEntityId, sourceBBox);
      }
    }

    if (!sourceBBox) {
      console.log(
        `[ConnectedSelection] [Tier 3] No bounding box available for entity ${sourceEntityId}`
      );
      return null;
    }
    
    // Check if source has computed bounding box (fake X/Y, real Z)
    const sourceIsComputed = this.computedBoundingBoxes.has(sourceEntityId);
    if (sourceIsComputed) {
      console.log(
        `[ConnectedSelection] [Tier 3] Source entity ${sourceEntityId} has computed bbox, using Z-only + property matching`
      );
    }

    const sourceCategory = this.categoryCache.get(sourceEntityId);
    const sourceSize = this.sizeCache.get(sourceEntityId);
    const sourceFabService = this.fabricationServiceCache.get(sourceEntityId);
    const sourceConnectors = this.connectorTypeCache.get(sourceEntityId) || [];
    const sourceGroupNumber = this.groupNumberCache.get(sourceEntityId);
    
    console.log(
      `[ConnectedSelection] [Tier 3] Searching by bounding box, source category: ${sourceCategory || 'unknown'}, size: ${sourceSize || 'unknown'}, groupNumber: ${sourceGroupNumber || 'none'}`
    );
    
    // #region agent log
    // H6, H9: Log source bounding box position
    const srcCenter = {x:(sourceBBox.min.x+sourceBBox.max.x)/2,y:(sourceBBox.min.y+sourceBBox.max.y)/2,z:(sourceBBox.min.z+sourceBBox.max.z)/2};
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'connected-element-selection.service.ts:Tier3Start',message:'Tier3: Source element position',data:{sourceEntityId,srcCenter:{x:srcCenter.x.toFixed(1),y:srcCenter.y.toFixed(1),z:srcCenter.z.toFixed(1)},srcBBoxMin:{x:sourceBBox.min.x.toFixed(1),y:sourceBBox.min.y.toFixed(1),z:sourceBBox.min.z.toFixed(1)},srcBBoxMax:{x:sourceBBox.max.x.toFixed(1),y:sourceBBox.max.y.toFixed(1),z:sourceBBox.max.z.toFixed(1)}},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H6,H9'})}).catch(()=>{});
    // #endregion

    // Get tolerance and scoring weights from config
    const config = this.configService.config();
    const baseTolerance = config.tolerances.tier3BoundingBox;
    const scoring = config.scoring;
    
    // DOMAIN-AWARE tolerance:
    // - Electrical: Use larger tolerances (1500mm for IFC) - conduits have larger gaps
    // - Pipes: Use strict tolerances (100mm) - need precise matching
    const sourceDomain = this.domainCache.get(sourceEntityId);
    const isElectrical = sourceDomain === DomainType.Electrical || 
                         sourceCategory?.toLowerCase().includes('conduit');
    
    let tolerance: number;
    if (isElectrical) {
      // Electrical ALWAYS gets larger tolerance (conduits have larger gaps)
      tolerance = Math.max(baseTolerance, 1500);
    } else if (this.isIfcModel) {
      // Pipes in IFC: strict tolerance
      tolerance = Math.min(baseTolerance, 100);
    } else {
      // Pipes in TRB: use config tolerance
      tolerance = baseTolerance;
    }
    
    console.log(`[ConnectedSelection] [Tier 3] Domain: ${sourceDomain || 'unknown'}, isElectrical: ${isElectrical}, tolerance: ${tolerance}mm (model: ${this.isIfcModel ? 'IFC' : 'TRB'})`);
    
    let bestMatch: { entityId: number; distance: number; score: number; matchDetails: string } | null = null;
    let checkedCount = 0;
    
    // For computed bboxes, collect all high-scoring candidates and pick the one with closest entity ID
    // This is a heuristic based on the observation that CAD exports often assign sequential IDs to connected elements
    const highScoringCandidates: Array<{ entityId: number; distance: number; score: number; matchDetails: string }> = [];
    
    // H10, H11, H13: For computed bboxes WITH fabrication service data, restrict search to nearby entity IDs
    // This is aggressive but works well for fabrication models where connected elements have sequential IDs
    // HOWEVER: If we have eM_Origin data (real spatial coordinates), we should rely on spatial proximity
    // instead of entity ID proximity, as entity IDs may not correlate with physical connectivity
    const hasFabricationData = this.fabricationServiceCache.size > 0;
    const hasEmOriginData = this.emOriginCache.size > 50; // Significant eM_Origin data available
    const sourceHasEmOrigin = this.emOriginCache.has(sourceEntityId);
    
    // When we have eM_Origin data, use a much larger window (or no window) and rely on spatial filtering later
    // Entity ID proximity is unreliable when we have real coordinates
    const useEntityIdWindow = sourceIsComputed && hasFabricationData && !hasEmOriginData;
    const entityIdSearchWindow = useEntityIdWindow ? 50 : Infinity;
    const minEntityId = useEntityIdWindow ? sourceEntityId - entityIdSearchWindow : -Infinity;
    const maxEntityId = useEntityIdWindow ? sourceEntityId + entityIdSearchWindow : Infinity;
    let skippedDueToIdWindow = 0;
    
    console.log(`[ConnectedSelection] [Tier 3] Entity ID window: ${useEntityIdWindow ? `±${entityIdSearchWindow}` : 'disabled (using eM_Origin spatial)'} (hasFabData: ${hasFabricationData}, hasEmOrigin: ${hasEmOriginData}, sourceHasEmOrigin: ${sourceHasEmOrigin}, computed: ${sourceIsComputed})`);

    // DOMAIN-AWARE entity ID distance:
    // - Electrical: Allow larger entity ID distances (entity IDs correlate well with connectivity)
    // - With eM_Origin: Disable entity ID restriction, rely on spatial filtering
    // - Pipes without eM_Origin: Be strict (entity IDs don't correlate as well, need spatial matching)
    const maxEntityIdDistance = isElectrical ? Infinity : (hasEmOriginData ? Infinity : 100);
    
    for (const candidateId of this.validEntityIds) {
      // For pipes, skip candidates that are far apart in entity ID space
      // For electrical, allow any entity ID distance
      const entityIdDist = Math.abs(candidateId - sourceEntityId);
      if (!isElectrical && entityIdDist > maxEntityIdDistance) {
        continue; // Too far apart in entity ID space (pipes only)
      }
      
      // H10, H11: Skip candidates outside the entity ID window for computed bboxes
      if (sourceIsComputed && (candidateId < minEntityId || candidateId > maxEntityId)) {
        skippedDueToIdWindow++;
        continue;
      }
      if (candidateId === sourceEntityId || selectedEntityIds.has(candidateId)) continue;
      
      const candidateIsComputed = this.computedBoundingBoxes.has(candidateId);

      const candidateCategory = this.categoryCache.get(candidateId);
      const categoryMatch =
        sourceCategory &&
        candidateCategory &&
        this.categoriesAreCompatible(sourceCategory, candidateCategory);

      if (sourceCategory && !categoryMatch) continue;
      
      // Size check early - skip non-fittings with different sizes (pipes only)
      // Electrical: Don't enforce strict size matching
      const candidateSize = this.sizeCache.get(candidateId);
      // Use fittingCache for accurate fitting detection (handles MEP Fabrication Ductwork correctly)
      const isFitting = this.fittingCache.get(candidateId) ?? 
                        (candidateCategory?.toLowerCase().includes('fitting') ?? false);
      if (!isElectrical && sourceSize !== undefined && candidateSize !== undefined && !isFitting) {
        const sizeDiff = Math.abs(sourceSize - candidateSize);
        if (sizeDiff > 5) {
          continue; // Different sizes and not a fitting - skip (pipes only)
        }
      }

      let candidateBBox = this.boundingBoxCache.get(candidateId);
      if (!candidateBBox) {
        candidateBBox = await this.getBoundingBoxOnDemand(modelId, candidateId);
        if (candidateBBox) {
          this.boundingBoxCache.set(candidateId, candidateBBox);
        }
      }

      if (!candidateBBox) continue;
      checkedCount++;

      // Use Z-only adjacency if both have computed bboxes (fake X/Y, real Z)
      let adjacency;
      if (sourceIsComputed && candidateIsComputed) {
        adjacency = this.checkZAxisAdjacency(sourceBBox, candidateBBox, tolerance);
      } else {
        adjacency = this.checkBoundingBoxAdjacency(sourceBBox, candidateBBox, tolerance);
      }

      if (adjacency.isAdjacent) {
        const matchDetails: string[] = [];
        
        // ========================================================
        // ENDPOINT GAP - Calculate actual gap between element ends
        // ========================================================
        // 
        // CRITICAL INSIGHT: Origin-to-origin distance is NOT the connection gap!
        // For connected ducts: origin distance ≈ (length1 + length2) / 2
        // But the actual ENDPOINT GAP should be ≈ 0 (elements touching)
        // 
        // Example: Two 4.67ft ducts connected end-to-end
        //   - Origin distance: ~4.67ft (centers are one duct-length apart)
        //   - Endpoint gap: ~0 (they're actually touching!)
        // 
        // For parallel runs at same elevation:
        //   - Origin distance might be small (runs are close)
        //   - Endpoint gap will be NEGATIVE (they "overlap" linearly) or LARGE
        //
        // The endpoint gap is calculated as:
        //   gap = origin_distance - (length1/2 + length2/2)
        //
        // For CONNECTED elements: gap ≈ 0 (within ~50mm tolerance)
        // For PARALLEL runs: gap is negative or very large
        
        let endpointGapMm: number | null = null;
        let originDistanceFt: number | null = null;
        
        if (sourceIsComputed && candidateIsComputed) {
          const sourceOrigin = this.emOriginCache.get(sourceEntityId);
          const candidateOrigin = this.emOriginCache.get(candidateId);
          
          if (sourceOrigin && candidateOrigin) {
            // Calculate origin-to-origin distance (in FEET - that's the eM_Origin unit)
            const dx = candidateOrigin.x - sourceOrigin.x;
            const dy = candidateOrigin.y - sourceOrigin.y;
            const dz = candidateOrigin.z - sourceOrigin.z;
            originDistanceFt = Math.sqrt(dx * dx + dy * dy + dz * dz);
            
            // Get element lengths (in mm)
            const sourceLengthMm = this.lengthCache.get(sourceEntityId);
            const candidateLengthMm = this.lengthCache.get(candidateId);
            
            if (sourceLengthMm && candidateLengthMm) {
              // Convert lengths to feet (1 foot = 304.8mm)
              const sourceLengthFt = sourceLengthMm / 304.8;
              const candidateLengthFt = candidateLengthMm / 304.8;
              
              // Calculate endpoint gap: origin distance minus half-lengths
              // Positive gap = elements have space between them
              // ~0 gap = elements are touching (CONNECTED!)
              // Negative gap = origins are closer than expected
              // 
              // NOTE: Negative gaps are COMMON for fittings because:
              // 1. Fittings have shorter lengths but origins not at geometric center
              // 2. Transitions/reducers connect elements of different sizes
              // 3. There may be offsets (eM_Offset-Width/Depth)
              // 
              // So we DON'T hard-filter on negative gaps - we use it for scoring instead
              const endpointGapFt = originDistanceFt - (sourceLengthFt / 2 + candidateLengthFt / 2);
              endpointGapMm = endpointGapFt * 304.8; // Convert to mm for scoring
              
              // HARD FILTER: Only filter out elements that are VERY far apart
              // This catches elements on completely different parts of the building
              // Using 2000mm (~6.5 feet) which is generous enough for most fitting configurations
              // The connector matching (+500/-800) will discriminate between valid/invalid candidates
              const maxAllowedGapMm = 2000; // ~6.5 feet - very generous to not filter valid connections
              
              if (endpointGapMm > maxAllowedGapMm) {
                // Gap too large - elements not actually touching
                continue;
              }
              
              // NO minimum gap filter - negative gaps are handled via scoring
              // This allows fittings/transitions with unusual origin placement to be considered
            } else {
              // No length data - fall back to origin distance filtering
              // Use generous filter since we can't calculate precise gap
              const maxConnectedDistance = 10; // feet
              if (originDistanceFt > maxConnectedDistance) {
                continue;
              }
            }
          } else {
            // No eM_Origin for source or candidate
            // Entity ID proximity is UNRELIABLE for determining connectivity:
            // - Some CAD exports have sequential IDs for connected elements
            // - Other exports (like this electrical model) don't correlate IDs with connectivity
            // 
            // STRATEGY: For electrical, don't filter by entity ID - rely on other signals
            // For pipes, use a moderate filter as a heuristic
            const entityIdDist = Math.abs(candidateId - sourceEntityId);
            
            if (isElectrical) {
              // Electrical: Don't filter by entity ID - IDs often don't correlate
              // The Z-only matching + property matching will handle filtering
              matchDetails.push('noOrigin-elec');
            } else {
              // Pipes: Use entity ID proximity as a heuristic (but not too strict)
              if (entityIdDist > 50) {
                continue; // Too far in ID space for pipes
              }
              matchDetails.push('noOrigin');
            }
          }
          matchDetails.push('zOnly');
        }
        
        // Base score starts at 0, distance determines score
        let score = 0;
        
        // SIMPLIFIED DISTANCE SCORING
        // Use origin-to-origin distance as the primary signal (when available)
        // Connected straights: ~4-5ft apart (one duct length)
        // Connected via fitting: ~2-4ft apart
        // Let connector matching (+500/-800) be the definitive signal
        
        if (originDistanceFt !== null) {
          // Use raw origin-to-origin distance (in feet)
          // Simpler and more reliable than endpoint gap calculation
          // which fails for fittings with non-centered origins
          if (originDistanceFt < 3) {
            // Very close - short element or fitting connection
            score += 1500;
            matchDetails.push(`CLOSE(${originDistanceFt.toFixed(1)}ft)`);
          } else if (originDistanceFt < 6) {
            // Typical connected distance (one duct length)
            score += 1000;
            matchDetails.push(`connected(${originDistanceFt.toFixed(1)}ft)`);
          } else if (originDistanceFt < 10) {
            // Possible via fitting or longer elements
            score += 500;
            matchDetails.push(`near(${originDistanceFt.toFixed(1)}ft)`);
          } else {
            // Unlikely to be directly connected
            score += 0;
            matchDetails.push(`far(${originDistanceFt.toFixed(1)}ft)`);
          }
        } else {
          // No eM_Origin - use bounding box gap
          // IMPORTANT: For electrical with computed bboxes, Z-touch doesn't reliably indicate connection
          // Multiple conduit runs at the same floor level will all "touch" on Z
          const gapDistance = adjacency.minDistance;
          
          if (isElectrical) {
            // REDUCED scoring for electrical - Z-only matching is unreliable
            if (gapDistance < 2) {
              score += 200; // Much lower than 800 - Z touch is weak signal for electrical
              matchDetails.push(`zTouch(${gapDistance.toFixed(1)})`);
            } else if (gapDistance < 30) {
              score += 100;
              matchDetails.push(`zNear(${gapDistance.toFixed(1)})`);
            } else {
              score += 50;
              matchDetails.push(`zGap(${gapDistance.toFixed(1)})`);
            }
          } else {
            // Full scoring for ducts/pipes
            if (gapDistance < 2) {
              score += 800;
              matchDetails.push(`TOUCH(${gapDistance.toFixed(1)})`);
            } else if (gapDistance < 30) {
              score += 500;
              matchDetails.push(`near(${gapDistance.toFixed(1)})`);
            } else {
              score += 200;
              matchDetails.push(`gap(${gapDistance.toFixed(1)})`);
            }
          }
        }
        
        // ENTITY ID CONTINUITY SCORING
        // For FABRICATION models (with eM_Origin), entity IDs correlate well with connectivity
        // For STANDARD REVIT exports (without eM_Origin), entity IDs often DON'T correlate
        // 
        // STRATEGY:
        // - If we have eM_Origin data: Apply entity ID bonus (it's reliable)
        // - If NO eM_Origin and electrical: NO bonus (IDs unreliable for electrical)
        // - If NO eM_Origin and pipes: Small bonus only (IDs somewhat reliable)
        const entityIdDist = Math.abs(candidateId - sourceEntityId);
        const hasReliableIdCorrelation = originDistanceFt !== null; // eM_Origin available means fabrication model
        
        if (hasReliableIdCorrelation) {
          // Fabrication model - entity IDs correlate with connectivity
          if (entityIdDist <= 5) {
            score += 300;
            matchDetails.push(`seqId(${entityIdDist})`);
          } else if (entityIdDist <= 10) {
            score += 200;
            matchDetails.push(`nearId(${entityIdDist})`);
          } else if (entityIdDist <= 20) {
            score += 100;
            matchDetails.push(`closeId(${entityIdDist})`);
          } else if (entityIdDist > 100) {
            score -= 200;
            matchDetails.push(`farId(${entityIdDist})`);
          }
        } else if (!isElectrical) {
          // Pipes without eM_Origin - apply reduced bonus
          if (entityIdDist <= 5) {
            score += 100; // Reduced bonus
            matchDetails.push(`seqId(${entityIdDist})`);
          } else if (entityIdDist <= 10) {
            score += 50;
            matchDetails.push(`nearId(${entityIdDist})`);
          }
          // No penalty for far IDs - we're not sure they don't correlate
        }
        // For electrical without eM_Origin: NO entity ID bonus/penalty
        // Entity IDs are unreliable for electrical models from standard Revit exports
        
        // Category matching (half weight for Tier 3)
        if (categoryMatch) {
          score += scoring.categoryCompatible / 2;
          matchDetails.push('category');
        }
        
        // Direction preference
        if (direction === 'forward' && adjacency.relativePosition === 'after') {
          score += scoring.directionPreference;
          matchDetails.push('direction');
        }
        if (direction === 'backward' && adjacency.relativePosition === 'before') {
          score += scoring.directionPreference;
          matchDetails.push('direction');
        }
        
        // NEW: Collinearity scoring - prefer elements aligned with chain direction
        const chainDir = this.getChainDirection();
        if (chainDir && !sourceIsComputed && !candidateIsComputed) {
          // Only apply for real bounding boxes where spatial data is reliable
          const candCenter = {
            x: (candidateBBox.min.x + candidateBBox.max.x) / 2,
            y: (candidateBBox.min.y + candidateBBox.max.y) / 2,
            z: (candidateBBox.min.z + candidateBBox.max.z) / 2,
          };
          const isFitting = this.fittingCache.get(candidateId) ?? 
            (candidateCategory?.toLowerCase().includes('fitting') ?? false);
          const collinearity = this.calculateCollinearityScore(
            srcCenter,
            candCenter,
            chainDir,
            isFitting
          );
          score += collinearity.score;
          if (collinearity.score !== 0) {
            matchDetails.push(collinearity.description);
          }
        }
        
        // Size matching (improves accuracy for fabrication models)
        // candidateSize already retrieved above for early filtering
        if (sourceSize !== undefined && candidateSize !== undefined) {
          const sizeDiff = Math.abs(sourceSize - candidateSize);
          if (sizeDiff < 1) {
            score += scoring.sizeMatchExact;
            matchDetails.push('exactSize');
          } else if (sizeDiff < 10) {
            score += scoring.sizeMatchClose;
            matchDetails.push('closeSize');
          }
        }
        
        // Fabrication Service matching (helps group elements from same system)
        // CRITICAL for computed bboxes - this is the main way to identify connected elements
        const candidateFabService = this.fabricationServiceCache.get(candidateId);
        if (sourceFabService && candidateFabService && sourceFabService === candidateFabService) {
          // Double weight for computed bboxes since spatial data is unreliable
          const fabServiceBonus = (sourceIsComputed && candidateIsComputed) 
            ? scoring.serviceTypeMatch * 2 
            : scoring.serviceTypeMatch;
          score += fabServiceBonus;
          matchDetails.push('fabService');
        } else if (sourceIsComputed && candidateIsComputed && sourceFabService && candidateFabService) {
          // For computed bboxes with different fab services, apply penalty
          // This helps avoid selecting elements from different systems
          score -= scoring.serviceTypeMatch;
        }
        
        // Connector type compatibility (NEW - for duct/pipe fittings)
        const candidateConnectors = this.connectorTypeCache.get(candidateId) || [];
        if (sourceConnectors.length > 0 && candidateConnectors.length > 0) {
          if (this.connectorsAreCompatible(sourceConnectors, candidateConnectors)) {
            score += scoring.sizeMatchClose; // Small bonus for compatible connectors
            matchDetails.push('connectors');
          }
        }
        
        // CONNECTOR ENDPOINT SIZE MATCHING
        // For DUCTS with eM_Origin: This is highly reliable - A 12"x20" connector MUST connect to a 12"x20"
        // For ELECTRICAL without eM_Origin: Less reliable - many conduit runs share standard sizes (4", 3/4")
        const sourceEndpoints = this.connectorEndpointsCache.get(sourceEntityId);
        const candidateEndpoints = this.connectorEndpointsCache.get(candidateId);
        const geometryConfig = this.configService.config().geometry;
        
        if (sourceEndpoints && candidateEndpoints && geometryConfig.enableCrossSectionValidation) {
          const connectorMatch = this.checkConnectorEndpointMatch(sourceEndpoints, candidateEndpoints);
          if (connectorMatch.hasMatch) {
            // Connector size match bonus - reduced for electrical (standard sizes are common)
            // For electrical without eM_Origin, many runs share sizes, so this is less distinctive
            let bonus: number;
            if (isElectrical && originDistanceFt === null) {
              // Electrical without spatial data: small bonus (size match is common)
              bonus = 50;
            } else {
              // Ducts/pipes or models with spatial data: full bonus
              bonus = Math.max(500, geometryConfig.crossSectionMatchBonus * 3);
            }
            score += bonus;
            matchDetails.push(`connector(${connectorMatch.matchedSize})`);
          } else {
            // If NEITHER connector matches, apply penalty
            // For electrical, smaller penalty (might just be different size conduits at same level)
            let penalty: number;
            if (isElectrical && originDistanceFt === null) {
              penalty = -100; // Small penalty for electrical
            } else {
              penalty = Math.min(-800, geometryConfig.crossSectionMismatchPenalty * 2.5);
            }
            score += penalty;
            matchDetails.push('connectorMismatch');
          }
        }
        
        // Group Number matching (C2F work package)
        // Bonus is scaled by group size - small groups are more meaningful
        const candidateGroupNumber = this.groupNumberCache.get(candidateId);
        if (sourceGroupNumber && candidateGroupNumber && sourceGroupNumber === candidateGroupNumber) {
          // Get group size to scale the bonus
          const groupKey = sourceGroupNumber.startsWith('+') ? sourceGroupNumber : `+${sourceGroupNumber}`;
          const groupMembers = this.groupNumberToEntities.get(groupKey);
          const groupSize = groupMembers?.size || 0;
          
          // Scale bonus inversely with group size
          // Small groups (< 20 elements): full bonus
          // Medium groups (20-100): half bonus
          // Large groups (> 100): minimal bonus (too many elements to be meaningful)
          let groupBonus = scoring.categoryCompatible;
          if (groupSize > 100) {
            groupBonus = Math.round(scoring.categoryCompatible * 0.1); // 10% for large groups
          } else if (groupSize > 20) {
            groupBonus = Math.round(scoring.categoryCompatible * 0.5); // 50% for medium groups
          }
          
          if (groupBonus > 0) {
            score += groupBonus;
            matchDetails.push(`groupNumber(${groupSize})`);
          }
        }
        
        // For computed bboxes WITHOUT eM_Origin:
        // - Electrical: Don't filter by entity ID (IDs unreliable)
        // - Pipes: Use moderate filter as heuristic
        if (sourceIsComputed && candidateIsComputed && originDistanceFt === null && !isElectrical) {
          const entityIdDistance = Math.abs(candidateId - sourceEntityId);
          if (entityIdDistance > 50) {
            continue; // Skip - too far in entity ID space (pipes only)
          }
          const idProximityBonus = Math.max(0, 100 - entityIdDistance * 5);
          score += idProximityBonus;
          matchDetails.push(`nearId(${entityIdDistance})`);
        }

        // #region agent log
        // H6, H7, H8, H9: Log adjacent candidates with SPATIAL details
        if (checkedCount <= 10 && adjacency.isAdjacent) {
          const srcCenter = {x:(sourceBBox.min.x+sourceBBox.max.x)/2,y:(sourceBBox.min.y+sourceBBox.max.y)/2,z:(sourceBBox.min.z+sourceBBox.max.z)/2};
          const candCenter = {x:(candidateBBox.min.x+candidateBBox.max.x)/2,y:(candidateBBox.min.y+candidateBBox.max.y)/2,z:(candidateBBox.min.z+candidateBBox.max.z)/2};
          const centerDist = Math.sqrt(Math.pow(candCenter.x-srcCenter.x,2)+Math.pow(candCenter.y-srcCenter.y,2)+Math.pow(candCenter.z-srcCenter.z,2));
          fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'connected-element-selection.service.ts:Tier3Scoring',message:'Tier3: Adjacent candidate SPATIAL',data:{candidateId,srcCenter:{x:srcCenter.x.toFixed(1),y:srcCenter.y.toFixed(1),z:srcCenter.z.toFixed(1)},candCenter:{x:candCenter.x.toFixed(1),y:candCenter.y.toFixed(1),z:candCenter.z.toFixed(1)},centerDistance:centerDist.toFixed(1),bboxDistance:adjacency.minDistance.toFixed(1),score,matchDetails:matchDetails.join('+')},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H6,H7,H8,H9'})}).catch(()=>{});
        }
        // #endregion
        
        const candidate = { 
          entityId: candidateId, 
          distance: adjacency.minDistance, 
          score,
          matchDetails: matchDetails.join('+') || 'proximity'
        };
        
        // For computed bboxes, collect all high-scoring candidates
        if (sourceIsComputed && candidateIsComputed) {
          highScoringCandidates.push(candidate);
        }
        
        if (!bestMatch || score > bestMatch.score) {
          bestMatch = candidate;
        }
      }
    }

    console.log(`[ConnectedSelection] [Tier 3] Checked ${checkedCount} candidates with bounding boxes`);

    // For computed bboxes with multiple high-scoring candidates, use entity ID as tiebreaker
    // Pick the candidate with the closest entity ID to the source
    if (sourceIsComputed && highScoringCandidates.length > 0 && bestMatch) {
      const topScore = bestMatch.score;
      // Get all candidates within 10% of the top score
      const nearTopCandidates = highScoringCandidates.filter(c => c.score >= topScore * 0.9);
      
      if (nearTopCandidates.length > 1) {
        // Sort by entity ID distance - pick the closest
        nearTopCandidates.sort((a, b) => {
          const distA = Math.abs(a.entityId - sourceEntityId);
          const distB = Math.abs(b.entityId - sourceEntityId);
          return distA - distB;
        });
        
        const closestIdCandidate = nearTopCandidates[0];
        if (closestIdCandidate.entityId !== bestMatch.entityId) {
          const closestIdDist = Math.abs(closestIdCandidate.entityId - sourceEntityId);
          console.log(`[ConnectedSelection] [Tier 3] Using entity ID proximity tiebreaker: ${bestMatch.entityId} -> ${closestIdCandidate.entityId} (id diff: ${closestIdDist} vs ${Math.abs(bestMatch.entityId - sourceEntityId)})`);
          bestMatch = closestIdCandidate;
        }
      }
    }

    // #region agent log
    // H3, H4, H5, H10, H11, H13: Log Tier 3 search results with entity ID window info
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'connected-element-selection.service.ts:Tier3End',message:'Tier3: Search complete',data:{sourceEntityId,sourceCategory,sourceSize,sourceFabService,sourceConnectors,sourceGroupNumber,checkedCount,foundMatch:!!bestMatch,bestMatch:bestMatch?{entityId:bestMatch.entityId,distance:bestMatch.distance,score:bestMatch.score,matchDetails:bestMatch.matchDetails}:null,tolerance,highScoringCount:highScoringCandidates.length,useEntityIdWindow,hasFabricationData,entityIdWindow:useEntityIdWindow?entityIdSearchWindow:'disabled',skippedDueToIdWindow,idRange:useEntityIdWindow?`${minEntityId}-${maxEntityId}`:'all'},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H3,H4,H5,H10,H11,H13'})}).catch(()=>{});
    // #endregion

    if (bestMatch) {
      // QUALITY CHECK: Reject low-quality matches that indicate end of run
      // If score is negative AND there's a connector mismatch, we've likely reached
      // the end of the ductwork run - don't select a random nearby element
      const hasConnectorMismatch = bestMatch.matchDetails?.includes('connectorMismatch');
      const hasLowScore = bestMatch.score < 0;
      
      if (hasLowScore && hasConnectorMismatch) {
        console.log(
          `[ConnectedSelection] [Tier 3] REJECTING low-quality match ${bestMatch.entityId} (score: ${bestMatch.score}, connectorMismatch) - likely end of run`
        );
        return null;
      }
      
      // Also reject if score is very negative (< -500) even without explicit mismatch info
      // This catches cases where multiple penalties accumulated
      if (bestMatch.score < -500) {
        console.log(
          `[ConnectedSelection] [Tier 3] REJECTING very low score match ${bestMatch.entityId} (score: ${bestMatch.score}) - no valid connection found`
        );
        return null;
      }
      
      console.log(
        `[ConnectedSelection] [Tier 3] Found adjacent element ${bestMatch.entityId} (distance: ${bestMatch.distance.toFixed(2)}, score: ${bestMatch.score}, match: ${bestMatch.matchDetails})`
      );
      // #region agent log
      // H6, H7, H8, H9: Log Tier 3 FINAL selection with spatial comparison
      const matchBBox = this.boundingBoxCache.get(bestMatch.entityId);
      if (matchBBox) {
        const matchCtr = {x:(matchBBox.min.x+matchBBox.max.x)/2,y:(matchBBox.min.y+matchBBox.max.y)/2,z:(matchBBox.min.z+matchBBox.max.z)/2};
        const srcCtr = {x:(sourceBBox.min.x+sourceBBox.max.x)/2,y:(sourceBBox.min.y+sourceBBox.max.y)/2,z:(sourceBBox.min.z+sourceBBox.max.z)/2};
        const realDist = Math.sqrt(Math.pow(matchCtr.x-srcCtr.x,2)+Math.pow(matchCtr.y-srcCtr.y,2)+Math.pow(matchCtr.z-srcCtr.z,2));
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'connected-element-selection.service.ts:Tier3Final',message:'Tier3: FINAL SELECTION',data:{sourceEntityId,selectedEntityId:bestMatch.entityId,srcCenter:{x:srcCtr.x.toFixed(1),y:srcCtr.y.toFixed(1),z:srcCtr.z.toFixed(1)},selectedCenter:{x:matchCtr.x.toFixed(1),y:matchCtr.y.toFixed(1),z:matchCtr.z.toFixed(1)},centerToCenter:realDist.toFixed(1),bboxDistance:bestMatch.distance.toFixed(1),score:bestMatch.score},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H6,H7,H8,H9'})}).catch(()=>{});
      }
      // #endregion
      return `${modelId}-${bestMatch.entityId}`;
    }

    return null;
  }

  /**
   * TIER 2: Find connected element by proximity using cached data
   */
  private async findConnectedByProximityFromCache(
    sourceEntityId: number,
    sourceConnections: ParsedConnection[],
    sourceDomain: DomainType,
    selectedEntityIds: Set<number>,
    modelId: string
  ): Promise<string | null> {
    const openConnections = sourceConnections.filter(c => c.point !== null);
    if (openConnections.length === 0) return null;

    // Get tolerance and scoring weights from config
    const config = this.configService.config();
    const tolerance = config.tolerances.tier2Proximity;
    const scoring = config.scoring;

    let bestMatch: { entityId: number; distance: number; score: number } | null = null;

    for (const [candidateId, candidateConnections] of this.parsedConnectionsCache) {
      if (selectedEntityIds.has(candidateId) || candidateId === sourceEntityId) continue;

      const candidateDomain = this.domainCache.get(candidateId) || DomainType.None;
      if (
        sourceDomain !== DomainType.None &&
        candidateDomain !== DomainType.None &&
        sourceDomain !== candidateDomain
      ) {
        continue;
      }

      for (const sourceConn of openConnections) {
        if (!sourceConn.point) continue;

        for (const candidateConn of candidateConnections) {
          if (!candidateConn.point) continue;

          const dist = this.distance3D(sourceConn.point, candidateConn.point);

          if (dist <= tolerance) {
            // Use configurable scoring weights
            let score = 100 - dist;

            if (sourceConn.direction && candidateConn.direction) {
              if (this.areDirectionsOpposite(sourceConn.direction, candidateConn.direction)) {
                score += scoring.directionAlignment;
              }
            }

            if (sourceConn.size && candidateConn.size) {
              const sizeDiff = Math.abs(sourceConn.size - candidateConn.size);
              if (sizeDiff < 1) score += scoring.sizeMatchExact;
              else if (sizeDiff < 10) score += scoring.sizeMatchClose;
            }

            if (!bestMatch || score > bestMatch.score) {
              bestMatch = { entityId: candidateId, distance: dist, score };
            }
          }
        }
      }
    }

    if (bestMatch) {
      console.log(
        `[ConnectedSelection] [Proximity] Best match: entity ${bestMatch.entityId} (distance: ${bestMatch.distance.toFixed(2)}mm, score: ${bestMatch.score.toFixed(0)})`
      );
      return `${modelId}-${bestMatch.entityId}`;
    }

    return null;
  }

  // ============================================
  // PRIVATE: BOUNDING BOX HELPERS
  // ============================================

  /**
   * Calculate the combined bounding box for a set of elements
   * Returns the axis-aligned bounding box that contains all elements
   */
  private calculateCombinedBoundingBox(elementIds: string[]): BoundingBox | null {
    if (elementIds.length === 0) return null;

    let combinedMin = { x: Infinity, y: Infinity, z: Infinity };
    let combinedMax = { x: -Infinity, y: -Infinity, z: -Infinity };
    let foundAny = false;

    for (const elementId of elementIds) {
      const parsed = this.parseElementId(elementId);
      if (!parsed) continue;

      const bbox = this.boundingBoxCache.get(parsed.entityId);
      if (!bbox) continue;

      foundAny = true;
      combinedMin.x = Math.min(combinedMin.x, bbox.min.x);
      combinedMin.y = Math.min(combinedMin.y, bbox.min.y);
      combinedMin.z = Math.min(combinedMin.z, bbox.min.z);
      combinedMax.x = Math.max(combinedMax.x, bbox.max.x);
      combinedMax.y = Math.max(combinedMax.y, bbox.max.y);
      combinedMax.z = Math.max(combinedMax.z, bbox.max.z);
    }

    if (!foundAny) return null;

    return { min: combinedMin, max: combinedMax };
  }

  /**
   * Get the dimensions of a bounding box (sorted as length > width > height)
   */
  private getBoundingBoxDimensions(bbox: BoundingBox): { length: number; width: number; height: number } {
    const dims = [
      bbox.max.x - bbox.min.x,
      bbox.max.y - bbox.min.y,
      bbox.max.z - bbox.min.z,
    ].sort((a, b) => b - a); // Sort descending

    return {
      length: dims[0],  // Longest dimension
      width: dims[1],   // Middle dimension
      height: dims[2],  // Shortest dimension
    };
  }

  /**
   * Check if a bounding box fits within shipping constraints
   */
  private fitsInConstraints(bbox: BoundingBox, constraints: ShippingConstraints): boolean {
    const dims = this.getBoundingBoxDimensions(bbox);
    return (
      dims.length <= constraints.maxLength &&
      dims.width <= constraints.maxWidth &&
      dims.height <= constraints.maxHeight
    );
  }

  private async getBoundingBoxOnDemand(
    modelId: string,
    entityId: number
  ): Promise<BoundingBox | null> {
    const viewer = this.viewerIntegration.getViewerInstance();
    const fullId = `${modelId}-${entityId}`;

    // Method 1: viewer.getObjectBounds
    if (viewer?.getObjectBounds) {
      try {
        const bounds = await viewer.getObjectBounds(fullId);
        if (bounds?.min && bounds?.max) {
          return { min: bounds.min, max: bounds.max };
        }
      } catch (e) {
        /* not available */
      }
    }

    // Method 2: Direct from model
    const models = viewer?.getModels?.() || [];
    for (const model of models) {
      const mId = model.modelId || model.id;
      if (mId !== modelId) continue;

      if (model.getObjectBounds) {
        try {
          const bounds = await model.getObjectBounds(entityId);
          if (bounds?.min && bounds?.max) {
            return { min: bounds.min, max: bounds.max };
          }
        } catch (e) {
          /* not available */
        }
      }

      if (model.getEntity) {
        try {
          const entity = await model.getEntity(entityId);
          const entityBounds = entity?.bounds || entity?.boundingBox;
          if (entityBounds?.min && entityBounds?.max) {
            return { min: entityBounds.min, max: entityBounds.max };
          }
        } catch (e) {
          /* not available */
        }
      }

      if (model.root) {
        const nodeBounds = this.findNodeBoundsById(model.root, entityId, 10);
        if (nodeBounds) {
          return nodeBounds;
        }
      }
    }

    return null;
  }

  private findNodeBoundsById(node: any, entityId: number, maxDepth: number): BoundingBox | null {
    if (!node || maxDepth <= 0) return null;

    try {
      const nodeId = node.entityId || node.id || node.objectId;
      if (nodeId === entityId) {
        const bounds = node.bounds || node.boundingBox || node.bbox || node.aabb;
        if (bounds?.min && bounds?.max) {
          return { min: bounds.min, max: bounds.max };
        }
        if (node.geometry?.boundingBox) {
          const bb = node.geometry.boundingBox;
          if (bb.min && bb.max) {
            return { min: bb.min, max: bb.max };
          }
        }
      }

      const children = node.children || node._children || [];
      if (Array.isArray(children)) {
        for (const child of children) {
          const result = this.findNodeBoundsById(child, entityId, maxDepth - 1);
          if (result) return result;
        }
      }
    } catch (e) {
      // Ignore traversal errors
    }

    return null;
  }

  private computeBoundingBoxFromProperties(propertySets: any[]): BoundingBox | null {
    // First, try IFC-style: OrientedBoundingBox with origin and extent vectors
    for (const pset of propertySets) {
      if (pset.name === 'OrientedBoundingBox' && Array.isArray(pset.properties)) {
        // Mark this as an IFC model - needs larger tolerances
        this.isIfcModel = true;
        
        const getProp = (name: string): number | null => {
          const prop = pset.properties.find((p: any) => p.name === name);
          return typeof prop?.value === 'number' ? prop.value : null;
        };
        
        // Get origin (OX, OY, OZ) - this is one corner of the oriented box
        const ox = getProp('OX');
        const oy = getProp('OY');
        const oz = getProp('OZ');
        
        // Get the three axis vectors that define the oriented box
        // Each row (XX,XY,XZ), (YX,YY,YZ), (ZX,ZY,ZZ) represents an axis direction and extent
        // The magnitude of each non-zero component indicates the extent
        const xx = getProp('XX') ?? 0;
        const xy = getProp('XY') ?? 0;
        const xz = getProp('XZ') ?? 0;
        const yx = getProp('YX') ?? 0;
        const yy = getProp('YY') ?? 0;
        const yz = getProp('YZ') ?? 0;
        const zx = getProp('ZX') ?? 0;
        const zy = getProp('ZY') ?? 0;
        const zz = getProp('ZZ') ?? 0;
        
        if (ox !== null && oy !== null && oz !== null) {
          // Compute axis-aligned bounding box by finding all 8 corners and taking min/max
          // The three vectors extend from origin: v1=(xx,xy,xz), v2=(yx,yy,yz), v3=(zx,zy,zz)
          // Corners are: origin, origin+v1, origin+v2, origin+v3, origin+v1+v2, etc.
          const corners = [
            { x: ox, y: oy, z: oz },
            { x: ox + xx, y: oy + xy, z: oz + xz },
            { x: ox + yx, y: oy + yy, z: oz + yz },
            { x: ox + zx, y: oy + zy, z: oz + zz },
            { x: ox + xx + yx, y: oy + xy + yy, z: oz + xz + yz },
            { x: ox + xx + zx, y: oy + xy + zy, z: oz + xz + zz },
            { x: ox + yx + zx, y: oy + yy + zy, z: oz + yz + zz },
            { x: ox + xx + yx + zx, y: oy + xy + yy + zy, z: oz + xz + yz + zz },
          ];
          
          const minX = Math.min(...corners.map(c => c.x));
          const maxX = Math.max(...corners.map(c => c.x));
          const minY = Math.min(...corners.map(c => c.y));
          const maxY = Math.max(...corners.map(c => c.y));
          const minZ = Math.min(...corners.map(c => c.z));
          const maxZ = Math.max(...corners.map(c => c.z));
          
          return {
            min: { x: minX, y: minY, z: minZ },
            max: { x: maxX, y: maxY, z: maxZ },
          };
        }
      }
    }
    
    // Second, try IFC-style: CalculatedGeometryValues with CenterOfGravity
    for (const pset of propertySets) {
      if (pset.name === 'CalculatedGeometryValues' && Array.isArray(pset.properties)) {
        const getProp = (name: string): number | null => {
          const prop = pset.properties.find((p: any) => p.name === name);
          return typeof prop?.value === 'number' ? prop.value : null;
        };
        
        const cogX = getProp('CenterOfGravityX');
        const cogY = getProp('CenterOfGravityY');
        const cogZ = getProp('CenterOfGravityZ');
        
        if (cogX !== null && cogY !== null && cogZ !== null) {
          // Create a small bounding box around the center of gravity
          // Use a default extent since we don't have size info
          const halfExtent = 200; // Default half-extent in mm
          
          return {
            min: { x: cogX - halfExtent, y: cogY - halfExtent, z: cogZ - halfExtent },
            max: { x: cogX + halfExtent, y: cogY + halfExtent, z: cogZ + halfExtent },
          };
        }
      }
    }
    
    // Third, try Revit-style: elevation and dimension properties
    let lowerZ: number | null = null;
    let upperZ: number | null = null;
    let middleElevation: number | null = null;
    let length: number | null = null;
    let diameter: number | null = null;
    let end1ToEnd2: number | null = null;

    for (const pset of propertySets) {
      if (!Array.isArray(pset.properties)) continue;

      for (const prop of pset.properties) {
        const name = prop.name;
        const value = prop.value;

        if (name === 'Lower End Bottom Elevation' && typeof value === 'number') {
          lowerZ = value;
        } else if (name === 'Upper End Top Elevation' && typeof value === 'number') {
          upperZ = value;
        } else if (name === 'Middle Elevation' && typeof value === 'number') {
          middleElevation = value;
        } else if (name === 'Length' && typeof value === 'number') {
          length = value;
        } else if (name === 'End1ToEnd2' && typeof value === 'number') {
          end1ToEnd2 = value;
        } else if (
          (name === 'Outside Diameter' || name === 'Fitting Outside Diameter') &&
          typeof value === 'string'
        ) {
          const match = value.match(/(\d+(?:\/\d+)?)/);
          if (match) {
            const parts = match[1].split('/');
            if (parts.length === 2) {
              diameter = (parseFloat(parts[0]) / parseFloat(parts[1])) * 25.4;
            } else {
              diameter = parseFloat(parts[0]) * 25.4;
            }
          }
        }
      }
    }

    if (lowerZ === null && upperZ === null && middleElevation === null) {
      return null;
    }

    if (!diameter) diameter = 50;

    let minZ: number, maxZ: number;
    if (lowerZ !== null && upperZ !== null) {
      minZ = lowerZ;
      maxZ = upperZ;
    } else if (middleElevation !== null && (length || end1ToEnd2)) {
      const halfLength = (length || end1ToEnd2)! / 2;
      minZ = middleElevation - halfLength;
      maxZ = middleElevation + halfLength;
    } else if (middleElevation !== null) {
      minZ = middleElevation - diameter;
      maxZ = middleElevation + diameter;
    } else {
      return null;
    }

    const halfDiameter = diameter / 2;

    return {
      min: { x: -halfDiameter, y: -halfDiameter, z: minZ },
      max: { x: halfDiameter, y: halfDiameter, z: maxZ },
    };
  }

  /**
   * Check Z-axis only adjacency for computed bounding boxes
   * Used when X/Y positions are fake (0,0) but Z values are real from elevation properties
   * This allows matching elements at similar elevations within the same duct run
   */
  private checkZAxisAdjacency(
    box1: BoundingBox,
    box2: BoundingBox,
    tolerance: number
  ): { isAdjacent: boolean; minDistance: number; relativePosition: 'before' | 'after' | 'unknown' } {
    // Only check Z-axis overlap/adjacency since X/Y are unreliable
    const gapZ = Math.max(0, box1.min.z - box2.max.z, box2.min.z - box1.max.z);
    
    // Check if Z ranges overlap or are within tolerance
    const zOverlap = box1.max.z >= box2.min.z && box2.max.z >= box1.min.z;
    const isAdjacent = zOverlap || gapZ <= tolerance;
    
    const center1Z = (box1.min.z + box1.max.z) / 2;
    const center2Z = (box2.min.z + box2.max.z) / 2;
    
    const relativePosition: 'before' | 'after' | 'unknown' = 
      center2Z > center1Z ? 'after' : center2Z < center1Z ? 'before' : 'unknown';
    
    return { isAdjacent, minDistance: gapZ, relativePosition };
  }

  private checkBoundingBoxAdjacency(
    box1: BoundingBox,
    box2: BoundingBox,
    tolerance: number
  ): { isAdjacent: boolean; minDistance: number; relativePosition: 'before' | 'after' | 'unknown' } {
    const gapX = Math.max(0, box1.min.x - box2.max.x, box2.min.x - box1.max.x);
    const gapY = Math.max(0, box1.min.y - box2.max.y, box2.min.y - box1.max.y);
    const gapZ = Math.max(0, box1.min.z - box2.max.z, box2.min.z - box1.max.z);

    const minDistance = Math.sqrt(gapX * gapX + gapY * gapY + gapZ * gapZ);
    const isAdjacent = minDistance <= tolerance;

    const center1 = {
      x: (box1.min.x + box1.max.x) / 2,
      y: (box1.min.y + box1.max.y) / 2,
      z: (box1.min.z + box1.max.z) / 2,
    };
    const center2 = {
      x: (box2.min.x + box2.max.x) / 2,
      y: (box2.min.y + box2.max.y) / 2,
      z: (box2.min.z + box2.max.z) / 2,
    };

    const diffX = Math.abs(center2.x - center1.x);
    const diffY = Math.abs(center2.y - center1.y);
    const diffZ = Math.abs(center2.z - center1.z);

    let relativePosition: 'before' | 'after' | 'unknown' = 'unknown';
    if (diffX >= diffY && diffX >= diffZ) {
      relativePosition = center2.x > center1.x ? 'after' : 'before';
    } else if (diffY >= diffX && diffY >= diffZ) {
      relativePosition = center2.y > center1.y ? 'after' : 'before';
    } else {
      relativePosition = center2.z > center1.z ? 'after' : 'before';
    }

    return { isAdjacent, minDistance, relativePosition };
  }

  /**
   * Determine the run direction based on the selection chain
   * Returns a direction vector normalized to determine "forward" along the run
   */
  private getChainDirection(): XYZ | null {
    const chain = this._selectionChain();
    if (chain.length < 2) return null;
    
    // Get bounding boxes for first and last elements in chain
    const firstParsed = this.parseElementId(chain[0]);
    const lastParsed = this.parseElementId(chain[chain.length - 1]);
    
    if (!firstParsed || !lastParsed) return null;
    
    const firstBBox = this.boundingBoxCache.get(firstParsed.entityId);
    const lastBBox = this.boundingBoxCache.get(lastParsed.entityId);
    
    if (!firstBBox || !lastBBox) return null;
    
    // Calculate direction from first to last
    const firstCenter = {
      x: (firstBBox.min.x + firstBBox.max.x) / 2,
      y: (firstBBox.min.y + firstBBox.max.y) / 2,
      z: (firstBBox.min.z + firstBBox.max.z) / 2,
    };
    const lastCenter = {
      x: (lastBBox.min.x + lastBBox.max.x) / 2,
      y: (lastBBox.min.y + lastBBox.max.y) / 2,
      z: (lastBBox.min.z + lastBBox.max.z) / 2,
    };
    
    const dx = lastCenter.x - firstCenter.x;
    const dy = lastCenter.y - firstCenter.y;
    const dz = lastCenter.z - firstCenter.z;
    const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
    
    if (length < 0.001) return null;
    
    return {
      x: dx / length,
      y: dy / length,
      z: dz / length,
    };
  }

  /**
   * Get the axis direction of a single element (for initial direction determination)
   * Uses connection points if available, otherwise bounding box elongation
   */
  private getElementAxisDirection(entityId: number): XYZ | null {
    // Method 1: Try connection points
    const connections = this.parsedConnectionsCache.get(entityId);
    if (connections && connections.length >= 2) {
      const p1 = connections[0].point;
      const p2 = connections[1].point;
      if (p1 && p2) {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const dz = p2.z - p1.z;
        const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (length > 0.001) {
          return { x: dx / length, y: dy / length, z: dz / length };
        }
      }
    }
    
    // Method 2: Use bounding box elongation
    const bbox = this.boundingBoxCache.get(entityId);
    if (bbox) {
      const dx = Math.abs(bbox.max.x - bbox.min.x);
      const dy = Math.abs(bbox.max.y - bbox.min.y);
      const dz = Math.abs(bbox.max.z - bbox.min.z);
      
      // Find the longest axis (the element runs along this direction)
      if (dx >= dy && dx >= dz && dx > 0.001) {
        return { x: 1, y: 0, z: 0 };
      } else if (dy >= dx && dy >= dz && dy > 0.001) {
        return { x: 0, y: 1, z: 0 };
      } else if (dz > 0.001) {
        return { x: 0, y: 0, z: 1 };
      }
    }
    
    return null;
  }

  /**
   * Check if a candidate position is in the direction of growth
   * Uses the chain direction to determine "forward" vs "backward"
   */
  private isInGrowthDirection(
    sourceCenter: XYZ,
    candidateCenter: XYZ,
    direction: 'forward' | 'backward',
    chainDirection: XYZ | null
  ): boolean {
    const toCandidate = {
      x: candidateCenter.x - sourceCenter.x,
      y: candidateCenter.y - sourceCenter.y,
      z: candidateCenter.z - sourceCenter.z,
    };
    
    if (chainDirection) {
      // Use chain direction - forward is same direction as chain
      const dot = this.dotProduct(toCandidate, chainDirection);
      if (direction === 'forward') {
        return dot > 0;
      } else {
        return dot < 0;
      }
    }
    
    // Fallback: No chain direction, can't determine
    return true;
  }

  /**
   * Validate the entire selection chain and return confidence score.
   * 
   * This method should be called after building a selection chain to verify
   * that all connections are geometrically sensible.
   * 
   * @returns ChainValidationResult with overall confidence and issues
   */
  validateSelectionChain(): ChainValidationResult {
    const chain = this._selectionChain();
    const validationConfig = this.configService.config().validation;
    
    if (!validationConfig.enablePostValidation) {
      return {
        overallConfidence: 100,
        suspiciousJoints: [],
        recommendations: [],
        isValid: true,
      };
    }
    
    if (chain.length < 2) {
      return {
        overallConfidence: 100,
        suspiciousJoints: [],
        recommendations: [],
        isValid: true,
      };
    }
    
    const suspiciousJoints: SuspiciousJoint[] = [];
    let totalPenalty = 0;
    const recommendations: string[] = [];
    
    // Get model ID from first element
    const firstParsed = this.parseElementId(chain[0]);
    const modelId = firstParsed?.modelId || '';
    
    // Validate each joint in the chain
    for (let i = 0; i < chain.length - 1; i++) {
      const elem1Parsed = this.parseElementId(chain[i]);
      const elem2Parsed = this.parseElementId(chain[i + 1]);
      
      if (!elem1Parsed || !elem2Parsed) continue;
      
      const validation = this.validateConnection(
        elem1Parsed.entityId,
        elem2Parsed.entityId,
        modelId
      );
      
      if (validation.issues.length > 0) {
        suspiciousJoints.push({
          element1Id: chain[i],
          element2Id: chain[i + 1],
          jointIndex: i,
          issues: validation.issues,
          confidencePenalty: validation.confidencePenalty,
        });
        totalPenalty += validation.confidencePenalty;
      }
    }
    
    // Check system consistency across chain
    const systems = new Set<string>();
    for (const elemId of chain) {
      const parsed = this.parseElementId(elemId);
      if (parsed) {
        const system = this.systemTemplateCache.get(parsed.entityId);
        if (system) systems.add(system);
      }
    }
    
    if (systems.size > 1 && validationConfig.warnOnSystemChange) {
      recommendations.push(`Chain spans ${systems.size} different system templates - verify selection`);
      totalPenalty += 5 * (systems.size - 1);
    }
    
    // Generate recommendations based on issues found
    const gapIssues = suspiciousJoints.filter(j => j.issues.some(i => i.includes('gap')));
    if (gapIssues.length > 0) {
      recommendations.push(`${gapIssues.length} joints have large gaps - elements may not be connected`);
    }
    
    const angleIssues = suspiciousJoints.filter(j => j.issues.some(i => i.includes('angle')));
    if (angleIssues.length > 0) {
      recommendations.push(`${angleIssues.length} joints have unusual angles - fittings may be missing`);
    }
    
    const sizeIssues = suspiciousJoints.filter(j => j.issues.some(i => i.includes('Size')));
    if (sizeIssues.length > 0) {
      recommendations.push(`${sizeIssues.length} joints have size changes without transitions`);
    }
    
    // Calculate overall confidence
    const overallConfidence = Math.max(0, 100 - totalPenalty);
    
    return {
      overallConfidence,
      suspiciousJoints,
      recommendations,
      isValid: overallConfidence >= 50,
    };
  }

  /**
   * Validate a connection between two elements geometrically.
   * Checks cross-section compatibility, alignment, gap, and size continuity.
   * 
   * @returns Validation result with confidence penalty and issues
   */
  private validateConnection(
    element1Id: number,
    element2Id: number,
    modelId: string
  ): {
    isValid: boolean;
    confidencePenalty: number;
    issues: string[];
  } {
    const issues: string[] = [];
    let confidencePenalty = 0;
    const validationConfig = this.configService.config().validation;
    
    // Get bounding boxes
    const bbox1 = this.boundingBoxCache.get(element1Id);
    const bbox2 = this.boundingBoxCache.get(element2Id);
    
    if (!bbox1 || !bbox2) {
      return { isValid: true, confidencePenalty: 5, issues: ['missing-bbox'] };
    }
    
    // 1. Gap check - calculate distance between elements
    const adjacency = this.checkBoundingBoxAdjacency(bbox1, bbox2, validationConfig.gapWarningThreshold * 2);
    if (adjacency.minDistance > validationConfig.gapWarningThreshold) {
      issues.push(`Large gap: ${adjacency.minDistance.toFixed(0)}mm`);
      confidencePenalty += 15;
    }
    
    // 2. Alignment check - verify elements are aligned or perpendicular
    const shape1 = this.classifyElementShape(bbox1);
    const shape2 = this.classifyElementShape(bbox2);
    
    // If both are linear, check they're roughly aligned or perpendicular
    if (shape1.shape === 'linear' && shape2.shape === 'linear' && 
        shape1.dominantAxis && shape2.dominantAxis) {
      // Calculate angle between dominant axes
      const axis1 = this.getAxisVector(shape1.dominantAxis);
      const axis2 = this.getAxisVector(shape2.dominantAxis);
      const dotProduct = Math.abs(
        axis1.x * axis2.x + axis1.y * axis2.y + axis1.z * axis2.z
      );
      
      // dotProduct near 1 = parallel, near 0 = perpendicular
      // Acceptable: parallel (>0.95) or perpendicular (<0.05)
      // Warning: angles in between (unusual for MEP)
      if (dotProduct > 0.05 && dotProduct < 0.95) {
        const angle = Math.acos(dotProduct) * (180 / Math.PI);
        if (angle > validationConfig.angleWarningThreshold && angle < (90 - validationConfig.angleWarningThreshold)) {
          issues.push(`Unusual angle: ${angle.toFixed(0)}°`);
          confidencePenalty += 20;
        }
      }
    }
    
    // 3. Size continuity check
    if (validationConfig.warnOnSizeDiscontinuity) {
      const size1 = this.sizeCache.get(element1Id);
      const size2 = this.sizeCache.get(element2Id);
      
      if (size1 !== undefined && size2 !== undefined) {
        const sizeDiff = Math.abs(size1 - size2);
        const maxSize = Math.max(size1, size2);
        const percentDiff = (sizeDiff / maxSize) * 100;
        
        // Allow up to 30% size difference without fitting
        if (percentDiff > 30) {
          const isFitting1 = this.fittingCache.get(element1Id) ?? false;
          const isFitting2 = this.fittingCache.get(element2Id) ?? false;
          
          if (!isFitting1 && !isFitting2) {
            issues.push(`Size change without fitting: ${sizeDiff.toFixed(0)}mm`);
            confidencePenalty += 25;
          }
        }
      }
    }
    
    // 4. System template consistency check  
    if (validationConfig.warnOnSystemChange) {
      const system1 = this.systemTemplateCache.get(element1Id);
      const system2 = this.systemTemplateCache.get(element2Id);
      
      if (system1 && system2 && system1 !== system2) {
        issues.push('System template mismatch');
        confidencePenalty += 10;
      }
    }
    
    return {
      isValid: confidencePenalty < 50,
      confidencePenalty,
      issues,
    };
  }

  /**
   * Get unit vector for an axis
   */
  private getAxisVector(axis: 'x' | 'y' | 'z'): XYZ {
    switch (axis) {
      case 'x': return { x: 1, y: 0, z: 0 };
      case 'y': return { x: 0, y: 1, z: 0 };
      case 'z': return { x: 0, y: 0, z: 1 };
    }
  }

  /**
   * Shape classification based on bounding box aspect ratios.
   * - 'linear': Elongated in one direction (pipe, duct straight, conduit)
   * - 'cubic': Similar dimensions in all directions (fittings, valves, junctions)
   * - 'planar': Flat in one direction (panels, plates) - rare in MEP
   */
  private classifyElementShape(bbox: BoundingBox): {
    shape: 'linear' | 'planar' | 'cubic';
    dominantAxis: 'x' | 'y' | 'z' | null;
    elongationRatio: number;
    description: string;
  } {
    const dx = Math.abs(bbox.max.x - bbox.min.x);
    const dy = Math.abs(bbox.max.y - bbox.min.y);
    const dz = Math.abs(bbox.max.z - bbox.min.z);
    
    // Sort dimensions largest to smallest
    const dims = [
      { axis: 'x' as const, size: dx },
      { axis: 'y' as const, size: dy },
      { axis: 'z' as const, size: dz },
    ].sort((a, b) => b.size - a.size);
    
    const largest = dims[0].size;
    const middle = dims[1].size;
    const smallest = dims[2].size;
    
    // Avoid division by zero
    if (middle < 0.001) {
      return { shape: 'linear', dominantAxis: dims[0].axis, elongationRatio: 100, description: 'degenerate-linear' };
    }
    
    const geometryConfig = this.configService.config().geometry;
    const elongationRatio = largest / middle;
    const flatnessRatio = middle / (smallest || 0.001);
    
    // Classification based on aspect ratios
    // Linear: longest dimension significantly larger than others
    if (elongationRatio >= geometryConfig.shapeLinearThreshold) {
      return {
        shape: 'linear',
        dominantAxis: dims[0].axis,
        elongationRatio,
        description: `linear-${dims[0].axis}(${elongationRatio.toFixed(1)}:1)`,
      };
    }
    
    // Planar: two dimensions similar, one much smaller
    if (flatnessRatio >= geometryConfig.shapeLinearThreshold && elongationRatio < 2) {
      return {
        shape: 'planar',
        dominantAxis: dims[2].axis, // The thin axis
        elongationRatio: flatnessRatio,
        description: `planar-${dims[2].axis}(${flatnessRatio.toFixed(1)}:1)`,
      };
    }
    
    // Cubic: all dimensions relatively similar
    return {
      shape: 'cubic',
      dominantAxis: null,
      elongationRatio,
      description: `cubic(${elongationRatio.toFixed(1)}:1)`,
    };
  }

  /**
   * Calculate shape matching score between source and candidate elements.
   * 
   * Expected patterns in MEP:
   * - linear → linear: Expected for straights continuing (bonus)
   * - linear → cubic: Expected at fittings/bends (small bonus)
   * - cubic → linear: Expected after fittings (small bonus)
   * - cubic → cubic: Unusual - fittings should connect to straights (penalty)
   */
  private calculateShapeMatchScore(
    sourceShape: ReturnType<typeof this.classifyElementShape>,
    candidateShape: ReturnType<typeof this.classifyElementShape>,
    hasDirectionChange: boolean
  ): { score: number; description: string } {
    const geometryConfig = this.configService.config().geometry;
    
    if (!geometryConfig.enableShapeClassification) {
      return { score: 0, description: 'shape-disabled' };
    }
    
    const srcShape = sourceShape.shape;
    const candShape = candidateShape.shape;
    
    // Linear to Linear - expected for pipe/duct runs
    if (srcShape === 'linear' && candShape === 'linear') {
      return { 
        score: geometryConfig.shapeMatchBonus, 
        description: 'linear-linear' 
      };
    }
    
    // Linear to Cubic (or vice versa) - expected at fittings
    if ((srcShape === 'linear' && candShape === 'cubic') ||
        (srcShape === 'cubic' && candShape === 'linear')) {
      // Extra bonus if there's a direction change (fitting at corner)
      const bonus = hasDirectionChange 
        ? geometryConfig.shapeMatchBonus 
        : Math.round(geometryConfig.shapeMatchBonus * 0.5);
      return { 
        score: bonus, 
        description: hasDirectionChange ? 'linear-cubic-corner' : 'linear-cubic' 
      };
    }
    
    // Cubic to Cubic - unusual (fittings connecting to fittings)
    if (srcShape === 'cubic' && candShape === 'cubic') {
      return { 
        score: geometryConfig.shapeMismatchPenalty, 
        description: 'cubic-cubic-penalty' 
      };
    }
    
    // Planar shapes - neutral (rare in MEP piping/ductwork)
    return { score: 0, description: 'planar-neutral' };
  }

  /**
   * Calculate collinearity score for a candidate based on alignment with chain direction.
   * 
   * Collinearity measures how well the candidate continues the established chain direction.
   * - Score > 0: Candidate is aligned (collinear) with chain direction
   * - Score < 0: Candidate is perpendicular or opposite to chain direction
   * 
   * @param sourceCenter Center of source element
   * @param candidateCenter Center of candidate element
   * @param chainDirection Established chain direction (null if chain too short)
   * @param candidateIsFitting Whether the candidate is a fitting (bends allowed)
   * @returns Collinearity score based on geometry config
   */
  private calculateCollinearityScore(
    sourceCenter: XYZ,
    candidateCenter: XYZ,
    chainDirection: XYZ | null,
    candidateIsFitting: boolean
  ): { score: number; alignment: number; description: string } {
    const geometryConfig = this.configService.config().geometry;
    
    // If collinearity is disabled, return 0
    if (!geometryConfig.enableCollinearity) {
      return { score: 0, alignment: 1, description: 'collinearity-disabled' };
    }
    
    // If no chain direction, can't calculate collinearity
    if (!chainDirection) {
      return { score: 0, alignment: 1, description: 'no-chain-direction' };
    }
    
    // Calculate vector from source to candidate
    const toCandidate = {
      x: candidateCenter.x - sourceCenter.x,
      y: candidateCenter.y - sourceCenter.y,
      z: candidateCenter.z - sourceCenter.z,
    };
    
    // Normalize the vector
    const length = Math.sqrt(
      toCandidate.x * toCandidate.x + 
      toCandidate.y * toCandidate.y + 
      toCandidate.z * toCandidate.z
    );
    
    if (length < 0.001) {
      return { score: 0, alignment: 1, description: 'zero-distance' };
    }
    
    const normalized = {
      x: toCandidate.x / length,
      y: toCandidate.y / length,
      z: toCandidate.z / length,
    };
    
    // Calculate alignment using dot product (absolute value to handle forward/backward)
    // alignment = 1.0: perfectly aligned (same or opposite direction)
    // alignment = 0.0: perfectly perpendicular
    const dotProduct = Math.abs(
      normalized.x * chainDirection.x +
      normalized.y * chainDirection.y +
      normalized.z * chainDirection.z
    );
    
    const alignment = Math.min(1.0, dotProduct); // Clamp to [0, 1]
    
    let score = 0;
    let description = '';
    
    if (alignment > 0.95) {
      // Nearly collinear - full bonus
      score = geometryConfig.collinearityBonus;
      description = 'collinear';
    } else if (alignment > 0.7) {
      // Mostly aligned - partial bonus
      score = Math.round(geometryConfig.collinearityBonus * 0.5);
      description = 'mostly-aligned';
    } else if (alignment < 0.3) {
      // Perpendicular - only penalize if NOT a fitting
      // Fittings (elbows, tees) are expected at direction changes
      if (candidateIsFitting) {
        score = Math.round(geometryConfig.collinearityBonus * 0.25);
        description = 'perpendicular-fitting-ok';
      } else {
        score = geometryConfig.perpendicularPenalty;
        description = 'perpendicular-penalty';
      }
    } else {
      // In between - slight penalty
      score = Math.round(geometryConfig.perpendicularPenalty * 0.3);
      description = 'misaligned';
    }
    
    return { score, alignment, description };
  }

  /**
   * Log a summary of geometry feature usage during candidate scoring.
   * This helps users understand whether their settings are being applied.
   */
  private logGeometryFeatureSummary(
    tier: number,
    candidateCount: number,
    collinearityApplied: number,
    shapeApplied: number,
    crossSectionApplied: number
  ): void {
    const geometryConfig = this.configService.config().geometry;
    
    const features: string[] = [];
    
    if (geometryConfig.enableCollinearity) {
      features.push(`collinearity: ${collinearityApplied}/${candidateCount}`);
    } else {
      features.push('collinearity: disabled');
    }
    
    if (geometryConfig.enableShapeClassification) {
      features.push(`shape: ${shapeApplied}/${candidateCount}`);
    } else {
      features.push('shape: disabled');
    }
    
    if (geometryConfig.enableCrossSectionValidation) {
      features.push(`crossSection: ${crossSectionApplied}/${candidateCount}`);
    } else {
      features.push('crossSection: disabled');
    }
    
    if (candidateCount > 0) {
      console.log(`[ConnectedSelection] [Tier ${tier}] Geometry features: ${features.join(', ')}`);
    }
  }

  // ============================================
  // PRIVATE: PROPERTY EXTRACTION HELPERS
  // ============================================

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

  private extractConnectionIds(propertySets: any[]): string[] {
    const connectedIds: string[] = [];

    for (const pset of propertySets) {
      if (pset.name === 'Data' && Array.isArray(pset.properties)) {
        for (const prop of pset.properties) {
          if (
            prop.name.startsWith('Connection connected object ID-') &&
            prop.value &&
            prop.value !== 'N/A'
          ) {
            connectedIds.push(prop.value);
          }
        }
      }
    }

    return connectedIds;
  }

  private extractParsedConnections(propertySets: any[]): ParsedConnection[] {
    const connections: ParsedConnection[] = [];

    for (const pset of propertySets) {
      if (pset.name === 'Data' && Array.isArray(pset.properties)) {
        for (let i = 1; i <= 4; i++) {
          const pointProp = pset.properties.find((p: any) => p.name === `Connection Point-${i}`);
          const dirProp = pset.properties.find((p: any) => p.name === `Connection Direction-${i}`);
          const sizeProp = pset.properties.find((p: any) => p.name === `Connection Size-${i}`);
          const connIdProp = pset.properties.find(
            (p: any) => p.name === `Connection connected object ID-${i}`
          );

          if (pointProp?.value && pointProp.value !== 'N/A') {
            connections.push({
              index: i,
              point: this.parseConnectionPoint(pointProp?.value),
              direction: this.parseConnectionDirection(dirProp?.value),
              size:
                sizeProp?.value && sizeProp.value !== 'N/A' ? parseFloat(sizeProp.value) : null,
              connectedId:
                connIdProp?.value && connIdProp.value !== 'N/A' ? connIdProp.value : null,
            });
          }
        }
        break;
      }
    }

    return connections;
  }

  private extractDomain(propertySets: any[]): DomainType {
    for (const pset of propertySets) {
      if (pset.name === 'Data' && Array.isArray(pset.properties)) {
        const domainProp = pset.properties.find((p: any) => p.name === 'Domain');
        if (domainProp?.value) {
          const val = domainProp.value.toLowerCase();
          if (val === 'pipe' || val.includes('pipe')) return DomainType.Pipe;
          if (val === 'duct' || val.includes('duct')) return DomainType.Duct;
          if (val === 'electrical' || val.includes('electrical')) return DomainType.Electrical;
        }
      }
    }
    return DomainType.None;
  }

  private extractCategory(propertySets: any[]): string | null {
    for (const pset of propertySets) {
      // Revit-style: Category in "Other" property set
      if (pset.name === 'Other' && Array.isArray(pset.properties)) {
        const categoryProp = pset.properties.find((p: any) => p.name === 'Category');
        if (categoryProp?.value && typeof categoryProp.value === 'string') {
          return categoryProp.value;
        }
      }
      // IFC-style: Category in "Pset_ProductRequirements" property set
      if (pset.name === 'Pset_ProductRequirements' && Array.isArray(pset.properties)) {
        const categoryProp = pset.properties.find((p: any) => p.name === 'Category');
        if (categoryProp?.value && typeof categoryProp.value === 'string') {
          return categoryProp.value;
        }
      }
    }
    return null;
  }

  private extractSystemTemplate(propertySets: any[]): string | null {
    // First try Revit-style: System Template in "Identity Data" property set
    for (const pset of propertySets) {
      if (pset.name === 'Identity Data' && Array.isArray(pset.properties)) {
        const systemTemplateProp = pset.properties.find((p: any) => p.name === 'System Template');
        if (
          systemTemplateProp?.value &&
          typeof systemTemplateProp.value === 'string' &&
          systemTemplateProp.value !== 'N/A'
        ) {
          return systemTemplateProp.value;
        }
      }
    }
    
    // NOTE: We intentionally do NOT use IFC Tag as a system identifier
    // because it often groups ALL elements of the same type together (e.g., all ductwork),
    // which is too broad for connected element selection.
    // For IFC models, we rely on Tier 3 (spatial proximity) instead of Tier 4.
    
    return null;
  }

  private extractServiceType(propertySets: any[]): string | null {
    for (const pset of propertySets) {
      if (pset.name === 'Identity Data' && Array.isArray(pset.properties)) {
        const serviceTypeProp = pset.properties.find((p: any) => p.name === 'Service Type');
        if (
          serviceTypeProp?.value &&
          typeof serviceTypeProp.value === 'string' &&
          serviceTypeProp.value !== 'N/A'
        ) {
          return serviceTypeProp.value;
        }
      }
    }
    return null;
  }

  /**
   * Extract System Name from Mechanical property set.
   * System Name identifies a SPECIFIC pipe run (e.g., "V 138"), much more specific
   * than System Template which groups all pipes of the same type.
   * 
   * This is the PRIMARY grouping signal for pipes - elements with the same
   * System Name are definitionally in the same connected run.
   */
  private extractSystemName(propertySets: any[]): string | null {
    for (const pset of propertySets) {
      if (pset.name === 'Mechanical' && Array.isArray(pset.properties)) {
        const systemNameProp = pset.properties.find((p: any) => p.name === 'System Name');
        if (
          systemNameProp?.value &&
          typeof systemNameProp.value === 'string' &&
          systemNameProp.value !== 'N/A'
        ) {
          return systemNameProp.value;
        }
      }
    }
    return null;
  }

  private extractTypeName(propertySets: any[]): string | null {
    for (const pset of propertySets) {
      if (pset.name === 'Identity Data' && Array.isArray(pset.properties)) {
        const typeProp = pset.properties.find((p: any) => p.name === 'Type' || p.name === 'Type Name');
        if (typeProp?.value && typeof typeProp.value === 'string' && typeProp.value !== 'N/A') {
          return typeProp.value;
        }
      }
    }
    return null;
  }

  private extractFamilyName(propertySets: any[]): string | null {
    for (const pset of propertySets) {
      if (pset.name === 'Identity Data' && Array.isArray(pset.properties)) {
        const familyProp = pset.properties.find((p: any) => p.name === 'Family' || p.name === 'Family Name');
        if (familyProp?.value && typeof familyProp.value === 'string' && familyProp.value !== 'N/A') {
          return familyProp.value;
        }
      }
    }
    return null;
  }

  private extractElementSize(propertySets: any[]): number | null {
    for (const pset of propertySets) {
      if (pset.name === 'Dimensions' || pset.name === 'Data') {
        if (Array.isArray(pset.properties)) {
          // Try to find size/diameter
          const sizeProp = pset.properties.find((p: any) => 
            p.name === 'Size' || 
            p.name === 'Diameter' || 
            p.name === 'Outside Diameter' ||
            p.name === 'Nominal Diameter'
          );
          if (sizeProp?.value) {
            // Handle numeric values
            if (typeof sizeProp.value === 'number') {
              return sizeProp.value;
            }
            // Handle string values like "4"" or "100mm"
            if (typeof sizeProp.value === 'string') {
              const numMatch = sizeProp.value.match(/(\d+(?:\.\d+)?)/);
              if (numMatch) {
                return parseFloat(numMatch[1]);
              }
            }
          }
        }
      }
    }
    return null;
  }

  /**
   * Check if two sets of connector types are compatible
   * Common MEP connector types: S+S (slip), TDF (duct flange), DTC (duct transition)
   * Most connector types can connect to each other - this is a soft compatibility check
   */
  private connectorsAreCompatible(connectors1: string[], connectors2: string[]): boolean {
    // Most connector types are interchangeable (S+S can connect to TDF, etc.)
    // The presence of connector data on both elements suggests they're meant to connect
    // We just verify they both have connector metadata
    return connectors1.length > 0 && connectors2.length > 0;
  }

  /**
   * Extract Fabrication Service from properties (for C2F/fabrication models)
   * This helps group elements that belong to the same fabrication system
   */
  private extractFabricationService(propertySets: any[]): string | null {
    for (const pset of propertySets) {
      if (pset.name === 'Mechanical' && Array.isArray(pset.properties)) {
        const fabServiceProp = pset.properties.find((p: any) => 
          p.name === 'Fabrication Service'
        );
        if (fabServiceProp?.value && typeof fabServiceProp.value === 'string') {
          return fabServiceProp.value;
        }
      }
    }
    return null;
  }

  /**
   * Extract connector types from properties (e.g., eM_Connector 1, eM_Connector 2)
   * Used for determining compatible connections in fabrication ductwork
   * Common types: S+S (slip and slip), TDF (duct flange), DTC (duct transition connector)
   */
  private extractConnectorTypes(propertySets: any[]): string[] {
    const connectorTypes: string[] = [];
    for (const pset of propertySets) {
      if (Array.isArray(pset.properties)) {
        // Look for eM_Connector properties
        const connectorProps = pset.properties.filter((p: any) =>
          p.name?.startsWith('eM_Connector') && p.value
        );
        for (const prop of connectorProps) {
          if (typeof prop.value === 'string' && prop.value.trim()) {
            connectorTypes.push(prop.value.trim());
          }
        }
      }
    }
    return connectorTypes;
  }

  /**
   * Extract eM_Origin coordinates from properties (REAL X/Y/Z position)
   * These are the actual spatial coordinates from fabrication data.
   * When computed bounding boxes have fake X/Y, these are the real positions.
   * 
   * Looks for: eM_OriginX, eM_OriginY, eM_OriginZ in the "Other" property set
   */
  private extractEmOrigin(propertySets: any[]): { x: number; y: number; z: number } | null {
    for (const pset of propertySets) {
      if (pset.name === 'Other' && Array.isArray(pset.properties)) {
        const xProp = pset.properties.find((p: any) => p.name === 'eM_OriginX');
        const yProp = pset.properties.find((p: any) => p.name === 'eM_OriginY');
        const zProp = pset.properties.find((p: any) => p.name === 'eM_OriginZ');
        
        if (xProp?.value !== undefined && yProp?.value !== undefined && zProp?.value !== undefined) {
          const x = typeof xProp.value === 'number' ? xProp.value : parseFloat(xProp.value);
          const y = typeof yProp.value === 'number' ? yProp.value : parseFloat(yProp.value);
          const z = typeof zProp.value === 'number' ? zProp.value : parseFloat(zProp.value);
          
          if (!isNaN(x) && !isNaN(y) && !isNaN(z)) {
            return { x, y, z };
          }
        }
      }
    }
    return null;
  }

  /**
   * Extract element length from fabrication properties
   * 
   * CRITICAL: Used to calculate actual endpoint gap (not origin-to-origin distance)
   * For connected ducts, origin distance ≈ (length1 + length2) / 2, but actual gap ≈ 0
   * This enables distinguishing connected elements from parallel runs at same elevation
   * 
   * Returns length in mm. Sources (priority order):
   * 1. eM_CenterlineLength (most accurate for MEP fabrication)
   * 2. eM_Length (alternative fabrication property)
   * 3. Dimensions.Length (IFC/Revit fallback)
   */
  private extractLength(propertySets: any[]): number | null {
    // Method 1: Check eM_CenterlineLength in "Other" pset (most accurate)
    for (const pset of propertySets) {
      if (pset.name === 'Other' && Array.isArray(pset.properties)) {
        const centerlineLengthProp = pset.properties.find((p: any) => p.name === 'eM_CenterlineLength');
        if (centerlineLengthProp?.value !== undefined) {
          const length = typeof centerlineLengthProp.value === 'number' 
            ? centerlineLengthProp.value 
            : parseFloat(centerlineLengthProp.value);
          if (!isNaN(length) && length > 0) {
            return length; // Already in mm
          }
        }
        
        // Method 2: Check eM_Length
        const emLengthProp = pset.properties.find((p: any) => p.name === 'eM_Length');
        if (emLengthProp?.value !== undefined) {
          const length = typeof emLengthProp.value === 'number' 
            ? emLengthProp.value 
            : parseFloat(emLengthProp.value);
          if (!isNaN(length) && length > 0) {
            return length; // Already in mm
          }
        }
      }
    }
    
    // Method 3: Fallback to Dimensions.Length
    for (const pset of propertySets) {
      if (pset.name === 'Dimensions' && Array.isArray(pset.properties)) {
        const lengthProp = pset.properties.find((p: any) => p.name === 'Length');
        if (lengthProp?.value !== undefined) {
          const length = typeof lengthProp.value === 'number' 
            ? lengthProp.value 
            : parseFloat(lengthProp.value);
          if (!isNaN(length) && length > 0) {
            return length; // Already in mm
          }
        }
      }
    }
    
    return null;
  }

  /**
   * Extract whether an element is a fitting (Transition, Elbow, Tee, etc.)
   * 
   * CRITICAL: For MEP Fabrication Ductwork, all elements have the same category
   * ("MEP Fabrication Ductwork") but different Family Names. The category-based
   * fitting detection fails for these models.
   * 
   * Detection methods (in priority order):
   * 1. eM_Fitting property in "Other" pset (1 = fitting, 0 = straight)
   * 2. Family Name containing fitting keywords (Transition, Elbow, Tee, etc.)
   * 3. Category containing "Fitting" (fallback for non-fabrication models)
   */
  private extractIsFitting(propertySets: any[], category?: string): boolean {
    // Method 1: Check eM_Fitting property (most reliable for fabrication models)
    for (const pset of propertySets) {
      if (pset.name === 'Other' && Array.isArray(pset.properties)) {
        const emFittingProp = pset.properties.find((p: any) => p.name === 'eM_Fitting');
        if (emFittingProp?.value !== undefined) {
          // eM_Fitting: 1 = fitting, 0 = straight
          const value = typeof emFittingProp.value === 'number' 
            ? emFittingProp.value 
            : parseInt(emFittingProp.value, 10);
          if (!isNaN(value)) {
            return value === 1;
          }
        }
        
        // Also check eM_Fitting Type property
        const emFittingTypeProp = pset.properties.find((p: any) => p.name === 'eM_Fitting Type');
        if (emFittingTypeProp?.value && typeof emFittingTypeProp.value === 'string') {
          const fittingType = emFittingTypeProp.value.toLowerCase();
          // "Straight" = not a fitting, anything else (Fitting, Transition, etc.) = fitting
          if (fittingType !== 'straight') {
            return true;
          }
        }
      }
    }
    
    // Method 2: Check Family Name for fitting keywords
    const fittingKeywords = [
      'transition', 'elbow', 'tee', 'cross', 'reducer', 'cap', 'coupling',
      'union', 'wye', 'bend', 'offset', 'branch', 'tap', 'saddle',
      'adapter', 'bushing', 'plug', 'nipple', 'connector'
    ];
    
    for (const pset of propertySets) {
      // Check Trimble Connect Identity Data for Family Name
      if (pset.name === 'Trimble Connect Identity Data' && Array.isArray(pset.properties)) {
        const familyNameProp = pset.properties.find((p: any) => p.name === 'Family Name');
        if (familyNameProp?.value && typeof familyNameProp.value === 'string') {
          const familyName = familyNameProp.value.toLowerCase();
          if (fittingKeywords.some(kw => familyName.includes(kw))) {
            return true;
          }
        }
      }
      
      // Also check Identity Data for Family / Family Name
      if (pset.name === 'Identity Data' && Array.isArray(pset.properties)) {
        const familyProp = pset.properties.find((p: any) => 
          p.name === 'Family' || p.name === 'Family Name'
        );
        if (familyProp?.value && typeof familyProp.value === 'string') {
          const familyName = familyProp.value.toLowerCase();
          if (fittingKeywords.some(kw => familyName.includes(kw))) {
            return true;
          }
        }
      }
    }
    
    // Method 3: Fallback - check if category contains "Fitting"
    if (category && category.toLowerCase().includes('fitting')) {
      return true;
    }
    
    return false;
  }

  /**
   * Extract connector endpoint sizes from properties
   * 
   * This enables DETERMINISTIC connector matching:
   * - A 12"x20" connector MUST connect to a 12"x20" connector
   * - For straights: both ends have the same size (e.g., c1="12x20", c2="12x20")
   * - For transitions: ends have different sizes (e.g., c1="12x20", c2="10x20")
   * 
   * Data sources (in priority order):
   * 1. VDC C1 SIZE / VDC C2 SIZE in "Other" pset (e.g., "20\"x18\"")
   * 2. Primary End / Secondary End psets with Width/Depth
   * 3. Dimensions.Size for straights (same on both ends)
   * 
   * @returns Object with c1 and c2 connector sizes, or null if not found
   */
  private extractConnectorEndpoints(propertySets: any[]): { c1: string; c2: string } | null {
    let c1Size: string | null = null;
    let c2Size: string | null = null;
    
    // Method 1: VDC C1 SIZE / VDC C2 SIZE in "Other" pset (most reliable)
    for (const pset of propertySets) {
      if (pset.name === 'Other' && Array.isArray(pset.properties)) {
        const c1Prop = pset.properties.find((p: any) => p.name === 'VDC C1 SIZE');
        const c2Prop = pset.properties.find((p: any) => p.name === 'VDC C2 SIZE');
        
        if (c1Prop?.value && typeof c1Prop.value === 'string') {
          // Normalize format: "20\"x18\"" -> "20x18"
          c1Size = this.normalizeConnectorSize(c1Prop.value);
        }
        if (c2Prop?.value && typeof c2Prop.value === 'string') {
          c2Size = this.normalizeConnectorSize(c2Prop.value);
        }
        
        if (c1Size && c2Size) {
          return { c1: c1Size, c2: c2Size };
        }
      }
    }
    
    // Method 2: Primary End / Secondary End psets with Width/Depth
    let primaryWidth: string | null = null;
    let primaryDepth: string | null = null;
    let secondaryWidth: string | null = null;
    let secondaryDepth: string | null = null;
    
    for (const pset of propertySets) {
      if (pset.name === 'Primary End' && Array.isArray(pset.properties)) {
        const widthProp = pset.properties.find((p: any) => 
          p.name === 'Main Primary Width' || p.name === 'Primary Width'
        );
        const depthProp = pset.properties.find((p: any) => 
          p.name === 'Main Primary Depth' || p.name === 'Primary Depth'
        );
        if (widthProp?.value) primaryWidth = String(widthProp.value);
        if (depthProp?.value) primaryDepth = String(depthProp.value);
      }
      
      if (pset.name === 'Secondary End' && Array.isArray(pset.properties)) {
        const widthProp = pset.properties.find((p: any) => 
          p.name === 'Main Secondary Width' || p.name === 'Secondary Width'
        );
        const depthProp = pset.properties.find((p: any) => 
          p.name === 'Main Secondary Depth' || p.name === 'Secondary Depth'
        );
        if (widthProp?.value) secondaryWidth = String(widthProp.value);
        if (depthProp?.value) secondaryDepth = String(depthProp.value);
      }
    }
    
    // Build connector sizes from Primary/Secondary End data
    if (primaryWidth && primaryDepth) {
      c1Size = `${this.normalizeNumericSize(primaryWidth)}x${this.normalizeNumericSize(primaryDepth)}`;
    }
    if (secondaryWidth && secondaryDepth) {
      c2Size = `${this.normalizeNumericSize(secondaryWidth)}x${this.normalizeNumericSize(secondaryDepth)}`;
    }
    
    // If we have primary but not secondary, check if it's a straight (same on both ends)
    if (c1Size && !c2Size) {
      // For straights, both connectors are the same
      c2Size = c1Size;
    }
    
    if (c1Size && c2Size) {
      return { c1: c1Size, c2: c2Size };
    }
    
    // Method 3: Dimensions.Size for straights (same on both ends)
    for (const pset of propertySets) {
      if (pset.name === 'Dimensions' && Array.isArray(pset.properties)) {
        const sizeProp = pset.properties.find((p: any) => p.name === 'Size');
        if (sizeProp?.value && typeof sizeProp.value === 'string') {
          const normalizedSize = this.normalizeConnectorSize(sizeProp.value);
          if (normalizedSize) {
            return { c1: normalizedSize, c2: normalizedSize };
          }
        }
      }
    }
    
    return null;
  }

  /**
   * Normalize connector size string to a consistent format
   * Examples:
   * - "20\"x18\"" -> "20x18"
   * - "12\"x20\"-10\"x20\"" -> "12x20" (first part only for transitions)
   * - "2\"ø" -> "2" (round pipes)
   */
  private normalizeConnectorSize(sizeStr: string): string {
    // Remove quotes, spaces, and standardize format
    let normalized = sizeStr.replace(/["\s]/g, '').toLowerCase();
    
    // Handle transition sizes like "12x20-10x20" - this is handled by VDC C1/C2 separately
    // so we just clean up any single size string
    
    // Remove diameter symbol (ø or o)
    normalized = normalized.replace(/[øo]/g, '');
    
    // If it contains 'x', keep the WxD format
    // If it's just a number, it's a diameter (round pipe)
    
    return normalized;
  }

  /**
   * Normalize a numeric size value (from Primary/Secondary End properties)
   * Examples: "20.000" -> "20", "12.5" -> "12.5"
   */
  private normalizeNumericSize(value: string): string {
    const num = parseFloat(value);
    if (isNaN(num)) return value;
    // Remove trailing zeros after decimal point
    return num % 1 === 0 ? String(Math.round(num)) : num.toFixed(1).replace(/\.?0+$/, '');
  }

  /**
   * Check if two elements have matching connector endpoints
   * 
   * Connected elements MUST have at least one matching connector size:
   * - Source c1 matches Candidate c1 or c2
   * - Source c2 matches Candidate c1 or c2
   * 
   * For example:
   * - Straight 12x20 (c1=12x20, c2=12x20) connects to Transition 12x20-10x20 (c1=12x20, c2=10x20)
   *   Match: source.c1 == candidate.c1 (both 12x20)
   * 
   * @returns Object with hasMatch boolean and the matched size string
   */
  private checkConnectorEndpointMatch(
    source: { c1: string; c2: string },
    candidate: { c1: string; c2: string }
  ): { hasMatch: boolean; matchedSize: string | null } {
    // Check all possible connector combinations
    const matches: string[] = [];
    
    if (source.c1 === candidate.c1) matches.push(source.c1);
    if (source.c1 === candidate.c2) matches.push(source.c1);
    if (source.c2 === candidate.c1) matches.push(source.c2);
    if (source.c2 === candidate.c2) matches.push(source.c2);
    
    // Remove duplicates
    const uniqueMatches = [...new Set(matches)];
    
    if (uniqueMatches.length > 0) {
      return { hasMatch: true, matchedSize: uniqueMatches[0] };
    }
    
    return { hasMatch: false, matchedSize: null };
  }

  /**
   * Extract Group Number from properties (C2F work package identifier)
   * This is a strong indicator of connected elements - elements in the same
   * Group Number are typically part of the same fabrication work package
   * Example: "050-D3-SAN" indicates floor 050, area D3, Sanitary system
   * 
   * NOTE: We do NOT use Spool Tag or Assembly Name here for CONNECTED SELECTION
   * because those are OUTPUT of the assembly process - models that need this selector
   * don't have them yet. However, Spool Tag IS extracted separately (see extractSpoolTag)
   * for auto-populating the assembly panel with pre-existing spools.
   */
  private extractGroupNumber(propertySets: any[]): string | null {
    for (const pset of propertySets) {
      if (pset.name === 'Identity Data' && Array.isArray(pset.properties)) {
        const groupNumberProp = pset.properties.find((p: any) => p.name === 'Group Number');
        if (groupNumberProp?.value && typeof groupNumberProp.value === 'string' && groupNumberProp.value.trim()) {
          return groupNumberProp.value.trim();
        }
      }
    }
    return null;
  }

  /**
   * Extract Spool Tag from element properties.
   * SysQue/legacy models store this as "Spool Tag" in "Identity Data".
   * C2F PSet models may store it as "SpoolTag" in "C2F_Data" or similar.
   * 
   * Unlike Group Number (which is used for connected selection), Spool Tag
   * represents a COMPLETED spool assignment and is used to auto-populate
   * the assembly panel with pre-existing spools from the model.
   */
  private extractSpoolTag(propertySets: any[]): string | null {
    for (const pset of propertySets) {
      if (Array.isArray(pset.properties)) {
        // SysQue/legacy: "Spool Tag" in "Identity Data"
        if (pset.name === 'Identity Data') {
          const spoolTagProp = pset.properties.find(
            (p: any) => p.name === 'Spool Tag'
          );
          if (spoolTagProp?.value && typeof spoolTagProp.value === 'string' && spoolTagProp.value.trim()) {
            return spoolTagProp.value.trim();
          }
        }
        // C2F PSet models: "SpoolTag" in C2F_Data or similar
        const psetName = (pset.name || '').toLowerCase();
        if (psetName.includes('c2f') || psetName.includes('fab')) {
          const spoolTagProp = pset.properties.find(
            (p: any) => p.name === 'SpoolTag' || p.name === 'Spool Tag'
          );
          if (spoolTagProp?.value && typeof spoolTagProp.value === 'string' && spoolTagProp.value.trim()) {
            return spoolTagProp.value.trim();
          }
        }
      }
    }
    return null;
  }

  /**
   * Get detected spools from the built index.
   * Returns a map of spool tag -> array of entity IDs for elements in that spool.
   * Returns empty map if index hasn't been built or no spools were found.
   */
  getDetectedSpools(): Map<string, number[]> {
    const result = new Map<string, number[]>();
    for (const [tag, entityIds] of this.spoolTagToEntities) {
      result.set(tag, Array.from(entityIds));
    }
    return result;
  }

  /**
   * Get the domain for a specific entity from the cached index.
   * Used by external callers to infer domain for detected spools.
   */
  getCachedDomain(entityId: number): DomainType | undefined {
    return this.domainCache.get(entityId);
  }

  /**
   * Check if spool tag data has been detected (from either full index build or raw data).
   */
  hasDetectedSpools(): boolean {
    return this.spoolTagToEntities.size > 0;
  }

  /**
   * Returns the modelId for which the spool caches were last populated.
   * Empty string if no spool data has been built yet.
   */
  getSpoolIndexModelId(): string {
    return this.spoolIndexModelId || this.indexModelId;
  }

  /**
   * Build a lightweight spool index from raw entity data received from the iframe.
   *
   * In iframe mode the Angular host cannot directly access the viewer API, so the
   * iframe scans all entities and sends back raw properties + bounding boxes via
   * `fab3d:connectivityIndexResult`. This method processes that data to extract
   * spool tags and domains, which is everything needed to auto-populate the
   * assembly panel with pre-existing spools.
   *
   * This does NOT set `indexBuilt = true` because it only populates spool-related
   * and domain caches — the full connectivity index (needed for R/T selection)
   * requires additional processing that still goes through `buildIndex()`.
   *
   * @param modelId  The model identifier (used for cache keys).
   * @param entities Raw entity data from the iframe's connectivity index scan.
   */
  buildSpoolIndexFromRawData(
    modelId: string,
    entities: { entityId: number; properties: any[]; bounds: { min: { x: number; y: number; z: number }; max: { x: number; y: number; z: number } } | null }[]
  ): void {
    const startTime = Date.now();

    // Clear spool-related caches (but leave the full connectivity index untouched)
    this.spoolTagCache.clear();
    this.spoolTagToEntities.clear();
    this.spoolIndexModelId = modelId;

    let domainsCached = 0;
    let spoolsCached = 0;

    for (const entity of entities) {
      if (!entity.properties || entity.properties.length === 0) continue;

      // Cache domain (needed for spool domain inference)
      const domain = this.extractDomain(entity.properties);
      if (domain !== DomainType.None) {
        this.domainCache.set(entity.entityId, domain);
        domainsCached++;
      }

      // Extract and cache Spool Tag
      const spoolTag = this.extractSpoolTag(entity.properties);
      if (spoolTag) {
        this.spoolTagCache.set(entity.entityId, spoolTag);
        if (!this.spoolTagToEntities.has(spoolTag)) {
          this.spoolTagToEntities.set(spoolTag, new Set());
        }
        this.spoolTagToEntities.get(spoolTag)!.add(entity.entityId);
        spoolsCached++;
      }
    }

    const elapsed = Date.now() - startTime;
    console.log(
      `[ConnectedSelection] Spool index from raw data: ${spoolsCached} elements across ${this.spoolTagToEntities.size} unique spools, ${domainsCached} domains cached (${entities.length} entities processed in ${elapsed}ms)`
    );
  }

  /**
   * Extract elevation data from properties (IFC/Revit models)
   * This is critical for finding connected elements when bounding boxes are unreliable.
   * Two pipes are connected when one's Top Elevation matches another's Bottom Elevation.
   * 
   * Looks in "Constraints" property set for:
   * - Bottom Elevation / Top Elevation (for pipes - linear elements)
   * - Middle Elevation (for horizontal pipes)
   * - Start/End Middle Elevation (for sloped pipes)
   * - Elevation from Level (for fittings - point elements, used as both top and bottom)
   */
  private extractElevationData(propertySets: any[]): { bottom: number; top: number; middle: number } | null {
    for (const pset of propertySets) {
      if (pset.name === 'Constraints' && Array.isArray(pset.properties)) {
        const bottomProp = pset.properties.find((p: any) => p.name === 'Bottom Elevation');
        const topProp = pset.properties.find((p: any) => p.name === 'Top Elevation');
        const middleProp = pset.properties.find((p: any) => p.name === 'Middle Elevation');
        const startMiddleProp = pset.properties.find((p: any) => p.name === 'Start Middle Elevation');
        const endMiddleProp = pset.properties.find((p: any) => p.name === 'End Middle Elevation');
        // For fittings (point elements), they have "Elevation from Level" instead of Bottom/Top
        const elevFromLevelProp = pset.properties.find((p: any) => p.name === 'Elevation from Level');
        
        // Case 1: Standard pipe elevation (Bottom/Top)
        const bottom = bottomProp?.value;
        const top = topProp?.value;
        
        if (typeof bottom === 'number' || typeof top === 'number') {
          // For middle, use explicit middle, or fallback to start/end middle
          let middle = middleProp?.value;
          if (typeof middle !== 'number') {
            // Try start or end middle as fallback
            middle = startMiddleProp?.value ?? endMiddleProp?.value;
          }
          
          return {
            bottom: typeof bottom === 'number' ? bottom : (typeof middle === 'number' ? middle : (top as number)),
            top: typeof top === 'number' ? top : (typeof middle === 'number' ? middle : (bottom as number)),
            middle: typeof middle === 'number' ? middle : ((bottom ?? 0) + (top ?? 0)) / 2,
          };
        }
        
        // Case 2: Fitting elevation (Elevation from Level) - point element
        // Fittings are point elements, so use the same elevation for top, bottom, and middle
        const elevFromLevel = elevFromLevelProp?.value;
        if (typeof elevFromLevel === 'number') {
          return {
            bottom: elevFromLevel,
            top: elevFromLevel,
            middle: elevFromLevel,
          };
        }
      }
    }
    return null;
  }

  // ============================================
  // PRIVATE: BOUNDARY DETECTION
  // ============================================

  /**
   * Check if an element is a boundary element based on configuration
   * @param entityId The entity ID to check
   * @param sourceEntityId Optional source entity ID for size comparison
   * @returns Boundary detection result
   */
  private isBoundaryElement(entityId: number, sourceEntityId?: number): BoundaryDetectionResult {
    const boundaries = this.configService.config().boundaries;
    
    const category = this.categoryCache.get(entityId);
    const typeName = this.typeNameCache.get(entityId);
    const familyName = this.familyNameCache.get(entityId);
    const domain = this.domainCache.get(entityId);
    const systemTemplate = this.systemTemplateCache.get(entityId);
    
    // Check for equipment boundary
    if (boundaries.stopAtEquipment) {
      if (this.isEquipmentElement(category, typeName, familyName)) {
        return {
          isBoundary: true,
          type: 'equipment',
          reason: `Equipment: ${typeName || familyName || category}`,
        };
      }
    }
    
    // Check for isolation (valves, dampers) boundary
    if (boundaries.stopAtIsolation) {
      if (this.isIsolationElement(category, typeName, familyName)) {
        return {
          isBoundary: true,
          type: 'isolation',
          reason: `Isolation: ${typeName || familyName || category}`,
        };
      }
    }
    
    // Check for size change boundary
    if (boundaries.stopAtSizeChange && sourceEntityId !== undefined) {
      const sourceSize = this.sizeCache.get(sourceEntityId);
      const candidateSize = this.sizeCache.get(entityId);
      
      if (sourceSize && candidateSize) {
        const sizeDiff = Math.abs(sourceSize - candidateSize);
        // Use a percentage-based threshold or absolute value
        const threshold = Math.min(sourceSize, candidateSize) * 0.3 * boundaries.sizeChangeThreshold;
        
        if (sizeDiff > threshold) {
          return {
            isBoundary: true,
            type: 'sizeChange',
            reason: `Size change: ${sourceSize} → ${candidateSize}`,
          };
        }
      }
    }
    
    // Check for system change boundary
    if (boundaries.stopAtSystemChange && sourceEntityId !== undefined) {
      const sourceSystemTemplate = this.systemTemplateCache.get(sourceEntityId);
      if (sourceSystemTemplate && systemTemplate && sourceSystemTemplate !== systemTemplate) {
        return {
          isBoundary: true,
          type: 'systemChange',
          reason: `System change`,
        };
      }
    }
    
    // Check for domain change boundary
    if (boundaries.stopAtDomainChange && sourceEntityId !== undefined) {
      const sourceDomain = this.domainCache.get(sourceEntityId);
      if (sourceDomain && domain && sourceDomain !== domain && 
          sourceDomain !== DomainType.None && domain !== DomainType.None) {
        return {
          isBoundary: true,
          type: 'domainChange',
          reason: `Domain change: ${sourceDomain} → ${domain}`,
        };
      }
    }
    
    return { isBoundary: false, type: 'none' };
  }

  /**
   * Check if element is equipment (pumps, AHUs, panels, etc.)
   */
  private isEquipmentElement(category?: string, typeName?: string, familyName?: string): boolean {
    const searchTerms = ['equipment', 'pump', 'ahu', 'air handler', 'panel', 'tank', 'vessel', 
                         'boiler', 'chiller', 'fan', 'coil', 'heat exchanger', 'vav', 'fcu'];
    
    const text = `${category || ''} ${typeName || ''} ${familyName || ''}`.toLowerCase();
    return searchTerms.some(term => text.includes(term));
  }

  /**
   * Check if element is an isolation device (valves, dampers, disconnects)
   */
  private isIsolationElement(category?: string, typeName?: string, familyName?: string): boolean {
    const searchTerms = ['valve', 'damper', 'disconnect', 'shutoff', 'isolation', 'gate valve',
                         'ball valve', 'check valve', 'butterfly valve', 'control valve'];
    
    const text = `${category || ''} ${typeName || ''} ${familyName || ''}`.toLowerCase();
    return searchTerms.some(term => text.includes(term));
  }

  // ============================================
  // PRIVATE: BRANCH HANDLING
  // ============================================

  /**
   * Check if an element is a branch point (Tee, Cross, etc. with 3+ connections)
   * @param entityId The entity ID to check
   * @returns Number of connections (3+ indicates a branch)
   */
  private getBranchConnectionCount(entityId: number): number {
    const connections = this.connectionGraph.get(entityId) || [];
    const parsedConnections = this.parsedConnectionsCache.get(entityId) || [];
    
    // Use whichever gives us more connections
    return Math.max(connections.length, parsedConnections.length);
  }

  /**
   * Check if element is a branch element (Tee, Cross, Y-junction)
   */
  private isBranchElement(entityId: number): boolean {
    const category = this.categoryCache.get(entityId);
    const typeName = this.typeNameCache.get(entityId);
    
    // Check by connection count
    const connectionCount = this.getBranchConnectionCount(entityId);
    if (connectionCount >= 3) {
      return true;
    }
    
    // Check by category/type name
    const searchTerms = ['tee', 'cross', 'wye', 'y-junction', 'branch', 'takeoff'];
    const text = `${category || ''} ${typeName || ''}`.toLowerCase();
    return searchTerms.some(term => text.includes(term));
  }

  /**
   * Get the best branch connection based on configured mode
   * @param entityId The branch element ID
   * @param direction Direction of growth
   * @param selectedEntityIds Already selected elements
   * @param modelId Model ID for element lookup
   * @returns Best element ID to follow, or null if no valid branch
   */
  private getBestBranchConnection(
    entityId: number,
    direction: 'forward' | 'backward',
    selectedEntityIds: Set<number>,
    modelId: string
  ): string | null {
    const branchConfig = this.configService.config().branches;
    const connections = this.connectionGraph.get(entityId) || [];
    
    // Filter to unselected connections
    const unselectedConnections: Array<{ uniqueId: string; entityId: number; size: number | undefined }> = [];
    
    for (const connUniqueId of connections) {
      const connEntityId = this.uniqueIdToEntityId.get(connUniqueId);
      if (connEntityId !== undefined && !selectedEntityIds.has(connEntityId)) {
        const size = this.sizeCache.get(connEntityId);
        unselectedConnections.push({ uniqueId: connUniqueId, entityId: connEntityId, size });
      }
    }
    
    if (unselectedConnections.length === 0) {
      return null;
    }
    
    // Single connection - no branching decision needed
    if (unselectedConnections.length === 1) {
      return `${modelId}-${unselectedConnections[0].entityId}`;
    }
    
    // Multiple connections - apply branch mode
    switch (branchConfig.mode) {
      case 'followMain':
        // Follow largest diameter path
        if (branchConfig.preferLargestDiameter) {
          const sorted = unselectedConnections
            .filter(c => c.size !== undefined)
            .sort((a, b) => (b.size || 0) - (a.size || 0));
          
          if (sorted.length > 0) {
            console.log(`[ConnectedSelection] [Branch] Following main (largest diameter): ${sorted[0].size}`);
            return `${modelId}-${sorted[0].entityId}`;
          }
        }
        // Fall back to first connection if no size data
        return `${modelId}-${unselectedConnections[0].entityId}`;
        
      case 'includeAll':
        // Return all branch connections (selectAllConnected will handle)
        // For single grow, just return first for now
        console.log(`[ConnectedSelection] [Branch] Include all mode - returning first of ${unselectedConnections.length}`);
        return `${modelId}-${unselectedConnections[0].entityId}`;
        
      case 'prompt':
        // For now, fall back to followMain behavior
        // Full prompt mode would need UI integration
        console.log(`[ConnectedSelection] [Branch] Prompt mode not yet implemented, using followMain`);
        if (branchConfig.preferLargestDiameter) {
          const sorted = unselectedConnections
            .filter(c => c.size !== undefined)
            .sort((a, b) => (b.size || 0) - (a.size || 0));
          
          if (sorted.length > 0) {
            return `${modelId}-${sorted[0].entityId}`;
          }
        }
        return `${modelId}-${unselectedConnections[0].entityId}`;
        
      default:
        return `${modelId}-${unselectedConnections[0].entityId}`;
    }
  }

  /**
   * Get all branch connections for includeAll mode
   */
  getAllBranchConnections(
    entityId: number,
    selectedEntityIds: Set<number>,
    modelId: string
  ): string[] {
    const connections = this.connectionGraph.get(entityId) || [];
    const result: string[] = [];
    
    for (const connUniqueId of connections) {
      const connEntityId = this.uniqueIdToEntityId.get(connUniqueId);
      if (connEntityId !== undefined && !selectedEntityIds.has(connEntityId)) {
        result.push(`${modelId}-${connEntityId}`);
      }
    }
    
    return result;
  }

  // ============================================
  // PRIVATE: GEOMETRY HELPERS
  // ============================================

  private parseConnectionPoint(value: string): XYZ | null {
    if (!value || value === 'N/A') return null;

    try {
      const parts = value.split(',').map(s => parseFloat(s.trim()));
      if (parts.length === 3 && parts.every(n => !isNaN(n))) {
        return { x: parts[0], y: parts[1], z: parts[2] };
      }
    } catch (e) {
      // Parse error
    }
    return null;
  }

  private parseConnectionDirection(value: string): XYZ | null {
    if (!value || value === 'N/A') return null;

    try {
      const cleaned = value.replace(/[()]/g, '');
      const parts = cleaned.split(',').map(s => parseFloat(s.trim()));
      if (parts.length === 3 && parts.every(n => !isNaN(n))) {
        return { x: parts[0], y: parts[1], z: parts[2] };
      }
    } catch (e) {
      // Parse error
    }
    return null;
  }

  private parseElementId(elementId: string): { modelId: string; entityId: number } | null {
    const match = elementId.match(/^(.+)-(\d+)$/);
    if (match) {
      return {
        modelId: match[1],
        entityId: parseInt(match[2], 10),
      };
    }
    return null;
  }

  private distance3D(a: XYZ, b: XYZ): number {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const dz = a.z - b.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  private dotProduct(a: XYZ, b: XYZ): number {
    return a.x * b.x + a.y * b.y + a.z * b.z;
  }

  private areDirectionsOpposite(dir1: XYZ, dir2: XYZ): boolean {
    const dot = this.dotProduct(dir1, dir2);
    return dot < -0.7;
  }

  private categoriesAreCompatible(cat1: string, cat2: string): boolean {
    const c1 = cat1.toLowerCase();
    const c2 = cat2.toLowerCase();

    if (c1 === c2) return true;

    if (
      (c1.includes('conduit') && c2.includes('conduit')) ||
      (c1.includes('conduit') && c2.includes('fitting')) ||
      (c2.includes('conduit') && c1.includes('fitting'))
    ) {
      return true;
    }

    if (
      (c1.includes('pipe') && c2.includes('pipe')) ||
      (c1.includes('pipe') && c2.includes('fitting')) ||
      (c2.includes('pipe') && c1.includes('fitting'))
    ) {
      return true;
    }

    if (
      (c1.includes('duct') && c2.includes('duct')) ||
      (c1.includes('duct') && c2.includes('fitting')) ||
      (c2.includes('duct') && c1.includes('fitting'))
    ) {
      return true;
    }

    return false;
  }
}
