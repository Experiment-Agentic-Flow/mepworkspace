/**
 * Selection Presets
 *
 * Domain-specific preset configurations for connected element selection.
 * Each preset is optimized for different MEP element types.
 */

import {
  ConnectedSelectionConfig,
  SelectionPresetName,
  DEFAULT_SCORING_CONFIG,
  DEFAULT_TIER_CONFIG,
  DEFAULT_TOLERANCE_CONFIG,
  DEFAULT_BEHAVIOR_CONFIG,
  DEFAULT_BOUNDARY_CONFIG,
  DEFAULT_BRANCH_CONFIG,
  DEFAULT_SELECTION_MODE_CONFIG,
  DEFAULT_AUTO_PROPOSE_CONFIG,
  DEFAULT_GEOMETRY_CONFIG,
  DEFAULT_VALIDATION_CONFIG,
  DEFAULT_STRATEGY_CONFIG,
} from '../../models/connected-selection-config.model';

/**
 * Pipes preset - optimized for piping systems
 *
 * Characteristics:
 * - All tiers enabled (pipes usually have good connection data)
 * - Standard tolerances work well for pipe connections
 * - Balanced scoring for fittings and straights
 */
export const PIPES_PRESET: ConnectedSelectionConfig = {
  tiers: {
    ...DEFAULT_TIER_CONFIG,
  },
  tolerances: {
    ...DEFAULT_TOLERANCE_CONFIG,
  },
  scoring: {
    ...DEFAULT_SCORING_CONFIG,
  },
  behavior: {
    ...DEFAULT_BEHAVIOR_CONFIG,
  },
  boundaries: {
    ...DEFAULT_BOUNDARY_CONFIG,
    stopAtIsolation: true, // Stop at valves for pipe systems
  },
  branches: {
    ...DEFAULT_BRANCH_CONFIG,
    mode: 'followMain', // Pipes: follow largest diameter
  },
  selectionMode: {
    ...DEFAULT_SELECTION_MODE_CONFIG,
  },
  autoPropose: {
    ...DEFAULT_AUTO_PROPOSE_CONFIG,
  },
  geometry: {
    ...DEFAULT_GEOMETRY_CONFIG,
  },
  validation: {
    ...DEFAULT_VALIDATION_CONFIG,
  },
  strategy: {
    ...DEFAULT_STRATEGY_CONFIG,
  },
};

/**
 * Conduits preset - optimized for electrical conduit systems
 *
 * Characteristics:
 * - Tier 2 (connection points) often unreliable for conduits (N/A values)
 * - Tighter tolerances - conduits are typically smaller
 * - Higher fitting bonus - bends are critical for conduit runs
 * - System Template (Tier 4) is primary detection method
 */
export const CONDUITS_PRESET: ConnectedSelectionConfig = {
  tiers: {
    enableTier1: true,
    enableTier2: false, // Often has N/A values for conduits
    enableTier3: true,
    enableTier4: true, // Primary method for conduits via System Template
  },
  tolerances: {
    tier2Proximity: 10,
    tier3BoundingBox: 30, // Tighter - conduits are smaller
    tier4Strict: 15, // Slightly tighter for conduit systems
  },
  scoring: {
    ...DEFAULT_SCORING_CONFIG,
    isFittingBonus: 75, // Higher bonus for conduit bends
    categoryCompatible: 120, // Stronger preference for compatible categories
  },
  behavior: {
    ...DEFAULT_BEHAVIOR_CONFIG,
  },
  boundaries: {
    ...DEFAULT_BOUNDARY_CONFIG,
    stopAtEquipment: true, // Stop at panels and junction boxes
  },
  branches: {
    ...DEFAULT_BRANCH_CONFIG,
    mode: 'followMain', // Conduits: follow main run
  },
  selectionMode: {
    ...DEFAULT_SELECTION_MODE_CONFIG,
  },
  autoPropose: {
    ...DEFAULT_AUTO_PROPOSE_CONFIG,
  },
  geometry: {
    ...DEFAULT_GEOMETRY_CONFIG,
    // Conduits benefit more from collinearity due to longer straight runs
    collinearityBonus: 120,
  },
  validation: {
    ...DEFAULT_VALIDATION_CONFIG,
  },
  strategy: {
    ...DEFAULT_STRATEGY_CONFIG,
  },
};

/**
 * Ducts preset - optimized for HVAC duct systems
 *
 * Characteristics:
 * - Larger tolerances - ducts are bigger elements
 * - Tier 4 often not applicable (different system organization)
 * - Connection point data usually reliable
 * - Size matching is important for ducts
 */
export const DUCTS_PRESET: ConnectedSelectionConfig = {
  tiers: {
    enableTier1: true,
    enableTier2: true,
    enableTier3: true,
    enableTier4: false, // Ducts often don't have System Template
  },
  tolerances: {
    tier2Proximity: 25, // Larger tolerance for bigger duct connections
    tier3BoundingBox: 100, // Much larger for duct bounding boxes
    tier4Strict: 20,
  },
  scoring: {
    ...DEFAULT_SCORING_CONFIG,
    sizeMatchExact: 40, // Size matching more important for ducts
    sizeMatchClose: 15,
    directionAlignment: 60, // Direction very important for duct flow
  },
  behavior: {
    ...DEFAULT_BEHAVIOR_CONFIG,
  },
  boundaries: {
    ...DEFAULT_BOUNDARY_CONFIG,
    stopAtEquipment: true, // Stop at AHUs, VAVs
  },
  branches: {
    ...DEFAULT_BRANCH_CONFIG,
    mode: 'followMain', // Ducts: follow main trunk
    preferLargestDiameter: true, // Follow flow direction (larger ducts)
  },
  selectionMode: {
    ...DEFAULT_SELECTION_MODE_CONFIG,
  },
  autoPropose: {
    ...DEFAULT_AUTO_PROPOSE_CONFIG,
    maxElements: 40, // Ducts are larger, fewer elements per assembly
  },
  geometry: {
    ...DEFAULT_GEOMETRY_CONFIG,
    // Ducts: cross-section validation is critical for rectangular ducts
    crossSectionMatchBonus: 200,
    crossSectionMismatchPenalty: -400,
  },
  validation: {
    ...DEFAULT_VALIDATION_CONFIG,
    // Larger gap threshold for ducts
    gapWarningThreshold: 150,
  },
  strategy: {
    ...DEFAULT_STRATEGY_CONFIG,
  },
};

/**
 * Custom preset - starts as a copy of pipes preset
 * Users can modify this through the config service
 */
export const CUSTOM_PRESET: ConnectedSelectionConfig = {
  tiers: {
    ...DEFAULT_TIER_CONFIG,
  },
  tolerances: {
    ...DEFAULT_TOLERANCE_CONFIG,
  },
  scoring: {
    ...DEFAULT_SCORING_CONFIG,
  },
  behavior: {
    ...DEFAULT_BEHAVIOR_CONFIG,
  },
  boundaries: {
    ...DEFAULT_BOUNDARY_CONFIG,
  },
  branches: {
    ...DEFAULT_BRANCH_CONFIG,
  },
  selectionMode: {
    ...DEFAULT_SELECTION_MODE_CONFIG,
  },
  autoPropose: {
    ...DEFAULT_AUTO_PROPOSE_CONFIG,
  },
  geometry: {
    ...DEFAULT_GEOMETRY_CONFIG,
  },
  validation: {
    ...DEFAULT_VALIDATION_CONFIG,
  },
  strategy: {
    ...DEFAULT_STRATEGY_CONFIG,
  },
};

/**
 * Auto preset - used when auto-detection is enabled
 * Starts as pipes preset but dynamically adapts based on selected element
 */
export const AUTO_PRESET: ConnectedSelectionConfig = {
  tiers: {
    ...DEFAULT_TIER_CONFIG,
  },
  tolerances: {
    ...DEFAULT_TOLERANCE_CONFIG,
  },
  scoring: {
    ...DEFAULT_SCORING_CONFIG,
  },
  behavior: {
    ...DEFAULT_BEHAVIOR_CONFIG,
  },
  boundaries: {
    ...DEFAULT_BOUNDARY_CONFIG,
  },
  branches: {
    ...DEFAULT_BRANCH_CONFIG,
  },
  selectionMode: {
    ...DEFAULT_SELECTION_MODE_CONFIG,
  },
  autoPropose: {
    ...DEFAULT_AUTO_PROPOSE_CONFIG,
  },
  geometry: {
    ...DEFAULT_GEOMETRY_CONFIG,
  },
  validation: {
    ...DEFAULT_VALIDATION_CONFIG,
  },
  strategy: {
    ...DEFAULT_STRATEGY_CONFIG,
  },
};

/**
 * All available presets indexed by name
 */
export const SELECTION_PRESETS: Record<SelectionPresetName, ConnectedSelectionConfig> = {
  auto: AUTO_PRESET,
  pipes: PIPES_PRESET,
  conduits: CONDUITS_PRESET,
  ducts: DUCTS_PRESET,
  custom: CUSTOM_PRESET,
};

/**
 * Default preset to use when no preference is specified
 * 'auto' adapts to the selected element type
 */
export const DEFAULT_PRESET: SelectionPresetName = 'auto';

/**
 * Human-readable names for presets (for UI display)
 */
export const PRESET_DISPLAY_NAMES: Record<SelectionPresetName, string> = {
  auto: 'Auto-Detect',
  pipes: 'Pipes',
  conduits: 'Electrical Conduits',
  ducts: 'HVAC Ducts',
  custom: 'Custom',
};

/**
 * Descriptions for each preset (for UI tooltips)
 */
export const PRESET_DESCRIPTIONS: Record<SelectionPresetName, string> = {
  auto: 'Automatically detects element type and applies appropriate settings based on your 3D selection.',
  pipes: 'Optimized for piping systems with standard tolerances and all detection tiers enabled.',
  conduits: 'Optimized for electrical conduits with System Template detection and tighter tolerances.',
  ducts: 'Optimized for HVAC ducts with larger tolerances to accommodate bigger element sizes.',
  custom: 'Custom configuration - modify individual parameters to fine-tune detection behavior.',
};

// ============================================
// QUALITY-AWARE PRESET ADJUSTMENTS
// These are merged with base presets based on detected data quality
// ============================================

import { DataQualityTier, ModelSourceType, DeepPartial } from '../../models/connected-selection-config.model';

/**
 * Quality adjustment type - partial config to merge with base preset
 */
type QualityAdjustment = DeepPartial<ConnectedSelectionConfig>;

/**
 * Adjustments for EXCELLENT quality data (has System Name or explicit connections)
 * Uses strict tolerances and trusts the data
 */
const QUALITY_EXCELLENT_ADJUSTMENT: QualityAdjustment = {
  tolerances: {
    tier2Proximity: 10,
    tier3BoundingBox: 50,
    tier4Strict: 20,
  },
  geometry: {
    enableCollinearity: true,
    collinearityBonus: 100,
    enableShapeClassification: true,
    enableCrossSectionValidation: true,
  },
  strategy: {
    lookAheadDepth: 1,
    enableAdaptiveTolerances: false, // Don't need adaptive - data is good
  },
};

/**
 * Adjustments for GOOD quality data (has connection points or System Template)
 */
const QUALITY_GOOD_ADJUSTMENT: QualityAdjustment = {
  geometry: {
    enableCollinearity: true,
    collinearityBonus: 120, // Slightly higher to help distinguish candidates
    enableShapeClassification: true,
    enableCrossSectionValidation: true,
  },
  strategy: {
    lookAheadDepth: 1,
    enableAdaptiveTolerances: true,
  },
};

/**
 * Adjustments for FAIR quality data (has real bounding boxes but limited metadata)
 */
const QUALITY_FAIR_ADJUSTMENT: QualityAdjustment = {
  tolerances: {
    tier2Proximity: 20,
    tier3BoundingBox: 80,
    tier4Strict: 30,
  },
  geometry: {
    enableCollinearity: true,
    collinearityBonus: 150, // Higher bonus - collinearity more important when connections unreliable
    perpendicularPenalty: -120,
    enableShapeClassification: true,
  },
  strategy: {
    lookAheadDepth: 2, // Look ahead more to verify paths
    enableAdaptiveTolerances: true,
  },
};

/**
 * Adjustments for POOR quality data (computed bboxes, minimal metadata)
 */
const QUALITY_POOR_ADJUSTMENT: QualityAdjustment = {
  tolerances: {
    tier2Proximity: 30,
    tier3BoundingBox: 120,
    tier4Strict: 50,
  },
  geometry: {
    enableCollinearity: true,
    collinearityBonus: 200, // Very high - critical when other data unreliable
    perpendicularPenalty: -150,
    enableShapeClassification: true,
    shapeMatchBonus: 75, // Higher shape bonus
  },
  validation: {
    enablePostValidation: true,
    gapWarningThreshold: 150, // More lenient
    angleWarningThreshold: 10,
  },
  strategy: {
    lookAheadDepth: 2,
    enableAdaptiveTolerances: true,
    lowQualityToleranceMultiplier: 2.5,
  },
};

/**
 * Adjustments for FABRICATION model source (has eM_Origin, C1/C2 connectors)
 */
const SOURCE_FABRICATION_ADJUSTMENT: QualityAdjustment = {
  geometry: {
    enableCrossSectionValidation: true,
    crossSectionMatchBonus: 250, // Critical for fabrication - connectors must match
    crossSectionMismatchPenalty: -500,
  },
  validation: {
    warnOnSizeDiscontinuity: true,
  },
};

/**
 * Adjustments for LEGACY model source (computed bboxes, minimal real data)
 */
const SOURCE_LEGACY_ADJUSTMENT: QualityAdjustment = {
  tolerances: {
    tier3BoundingBox: 150, // Much more lenient
  },
  geometry: {
    // Rely more on collinearity and shape when spatial data unreliable
    enableCollinearity: true,
    collinearityBonus: 180,
    enableShapeClassification: true,
    // Less trust in cross-section data
    enableCrossSectionValidation: false,
  },
};

/**
 * Quality adjustments indexed by tier
 */
export const QUALITY_ADJUSTMENTS: Record<DataQualityTier, QualityAdjustment> = {
  excellent: QUALITY_EXCELLENT_ADJUSTMENT,
  good: QUALITY_GOOD_ADJUSTMENT,
  fair: QUALITY_FAIR_ADJUSTMENT,
  poor: QUALITY_POOR_ADJUSTMENT,
};

/**
 * Source adjustments indexed by model source type
 */
export const SOURCE_ADJUSTMENTS: Record<ModelSourceType, QualityAdjustment> = {
  fabrication: SOURCE_FABRICATION_ADJUSTMENT,
  standard: {}, // No adjustment for standard models
  legacy: SOURCE_LEGACY_ADJUSTMENT,
};

/**
 * Domain-specific adjustments (applied on top of base preset)
 */
export const DOMAIN_QUALITY_ADJUSTMENTS = {
  /**
   * Pipes with excellent data (System Name available)
   */
  pipes_excellent: {
    geometry: {
      collinearityBonus: 100,
    },
  } as QualityAdjustment,

  /**
   * Pipes with poor data - rely more on geometric analysis
   */
  pipes_poor: {
    tolerances: {
      tier3BoundingBox: 100,
    },
    geometry: {
      collinearityBonus: 180,
      enableShapeClassification: true,
    },
    strategy: {
      lookAheadDepth: 2,
    },
  } as QualityAdjustment,

  /**
   * Ducts with fabrication data (C1/C2 connectors)
   */
  ducts_fabrication: {
    geometry: {
      enableCrossSectionValidation: true,
      crossSectionMatchBonus: 300, // Very high - deterministic matching
      crossSectionMismatchPenalty: -600,
      shapeLinearThreshold: 2.5, // Ducts can be shorter
    },
  } as QualityAdjustment,

  /**
   * Ducts without fabrication data
   */
  ducts_standard: {
    tolerances: {
      tier3BoundingBox: 150,
    },
    geometry: {
      enableShapeClassification: true,
      shapeMatchBonus: 80,
      enableCrossSectionValidation: false, // Can't rely on it
    },
  } as QualityAdjustment,

  /**
   * Conduits with System Template
   */
  conduits_good: {
    geometry: {
      enableCollinearity: true,
      collinearityBonus: 150, // High - conduits have long straight runs
      perpendicularPenalty: -150,
    },
  } as QualityAdjustment,

  /**
   * Conduits without System Template
   */
  conduits_poor: {
    tolerances: {
      tier3BoundingBox: 50,
    },
    geometry: {
      collinearityBonus: 200, // Very high
    },
    strategy: {
      lookAheadDepth: 2,
    },
  } as QualityAdjustment,
};
