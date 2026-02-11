/**
 * Connected Element Selection Configuration
 *
 * Defines configurable parameters for the connected element selection feature,
 * allowing fine-tuning of detection tolerances, tier behavior, and scoring weights.
 */

/**
 * Tier toggle configuration - enable/disable specific detection tiers
 */
export interface SelectionTierConfig {
  /** Tier 1: Explicit Connection ID lookup (fastest, most accurate) */
  enableTier1: boolean;
  /** Tier 2: Connection Point Proximity detection */
  enableTier2: boolean;
  /** Tier 3: Bounding Box Adjacency (broadest fallback) */
  enableTier3: boolean;
  /** Tier 4: System Template + Category + Spatial Proximity */
  enableTier4: boolean;
}

/**
 * Tolerance configuration - distance thresholds for each tier
 */
export interface SelectionToleranceConfig {
  /** Tier 2: Connection point proximity tolerance in mm */
  tier2Proximity: number;
  /** Tier 3: Bounding box adjacency tolerance in model units */
  tier3BoundingBox: number;
  /** Tier 4: Strict proximity tolerance for system template matching in model units */
  tier4Strict: number;
}

/**
 * Scoring weight configuration - influence detection candidate ranking
 */
export interface SelectionScoringConfig {
  /** Points for direction vectors pointing toward each other (Tier 2) */
  directionAlignment: number;
  /** Points for exact size match within 1mm (Tier 2) */
  sizeMatchExact: number;
  /** Points for close size match within 10mm (Tier 2) */
  sizeMatchClose: number;
  /** Points for compatible category (e.g., Conduits ↔ Conduit Fittings) */
  categoryCompatible: number;
  /** Bonus points for candidate being a fitting/bend */
  isFittingBonus: number;
  /** Points for matching Service Type (Tier 4) */
  serviceTypeMatch: number;
  /** Points for direction preference (forward/backward alignment) */
  directionPreference: number;
  /** Base score for Tier 4 candidates before penalties */
  baseScoreTier4: number;
  /** Multiplier for distance² penalty in Tier 4 scoring */
  distancePenaltyFactor: number;
}

/**
 * Behavior configuration - controls selection behavior limits
 */
export interface SelectionBehaviorConfig {
  /** Maximum number of elements to select with selectAllConnected (safety limit) */
  maxElementsSelectAll: number;
  /** Maximum iterations for constrained selection */
  maxIterationsConstrained: number;
}

/**
 * Boundary configuration - controls where selection should stop
 */
export interface SelectionBoundaryConfig {
  /** Stop at equipment elements (pumps, AHUs, panels) */
  stopAtEquipment: boolean;
  /** Stop at isolation elements (valves, dampers, disconnects) */
  stopAtIsolation: boolean;
  /** Stop when pipe/conduit/duct size changes significantly */
  stopAtSizeChange: boolean;
  /** Size change threshold - stop if size changes by this many increments (e.g., 2 = 2 pipe sizes) */
  sizeChangeThreshold: number;
  /** Stop when System Type/Template changes */
  stopAtSystemChange: boolean;
  /** Stop when domain changes (e.g., Pipe -> Duct) */
  stopAtDomainChange: boolean;
}

/**
 * Type of boundary that was detected
 */
export type BoundaryType = 'equipment' | 'isolation' | 'sizeChange' | 'systemChange' | 'domainChange' | 'none';

/**
 * Branch handling mode - how to handle Tee/junction elements
 */
export type BranchMode = 'followMain' | 'prompt' | 'includeAll';

/**
 * Branch handling configuration
 */
export interface SelectionBranchConfig {
  /** How to handle branches when growing selection */
  mode: BranchMode;
  /** Whether to prefer the largest diameter path when following main */
  preferLargestDiameter: boolean;
}

/**
 * Selection mode - how R/T keys interact with each other
 */
export type SelectionMode = 'independent' | 'bidirectional';

/**
 * Selection mode configuration
 */
export interface SelectionModeConfig {
  /**
   * Selection mode behavior:
   * - 'independent': R grows forward, T grows backward (both directions work independently)
   * - 'bidirectional': R and T are opposites - pressing the other key shrinks first before growing
   */
  mode: SelectionMode;
}

/**
 * Geometric analysis configuration - shape and alignment-based improvements
 */
export interface SelectionGeometryConfig {
  /** Enable chain direction preference (collinearity analysis) */
  enableCollinearity: boolean;
  /** Bonus points for elements aligned with chain direction (default: 100) */
  collinearityBonus: number;
  /** Penalty for perpendicular elements that are not fittings (default: -100) */
  perpendicularPenalty: number;
  /** Enable shape-based element classification using bounding box aspect ratios */
  enableShapeClassification: boolean;
  /** Aspect ratio threshold to classify element as linear (pipe/duct straight) (default: 3) */
  shapeLinearThreshold: number;
  /** Bonus for expected shape transitions (linear→linear, linear→cubic at corner) (default: 50) */
  shapeMatchBonus: number;
  /** Penalty for unexpected shape transitions (cubic→cubic) (default: -50) */
  shapeMismatchPenalty: number;
  /** Enable cross-section validation for connector matching */
  enableCrossSectionValidation: boolean;
  /** Bonus for matching cross-section dimensions (default: 150) */
  crossSectionMatchBonus: number;
  /** Penalty for cross-section mismatch without fitting (default: -300) */
  crossSectionMismatchPenalty: number;
}

/**
 * Selection validation configuration - post-selection quality checks
 */
export interface SelectionValidationConfig {
  /** Enable post-selection chain validation with confidence scoring */
  enablePostValidation: boolean;
  /** Gap threshold (mm) above which to warn (default: 100) */
  gapWarningThreshold: number;
  /** Angle threshold (degrees) for misalignment warning (default: 5) */
  angleWarningThreshold: number;
  /** Warn when size changes without a fitting/transition */
  warnOnSizeDiscontinuity: boolean;
  /** Warn when system template changes within chain */
  warnOnSystemChange: boolean;
}

/**
 * Selection strategy configuration - algorithm behavior
 */
export interface SelectionStrategyConfig {
  /** Look-ahead depth: 0 = greedy (fastest), 1-2 = consider next connections */
  lookAheadDepth: 0 | 1 | 2;
  /** Enable adaptive tolerances based on model quality metrics */
  enableAdaptiveTolerances: boolean;
  /** Minimum quality score (0-100) to use strict tolerances (default: 80) */
  strictToleranceQualityThreshold: number;
  /** Tolerance multiplier for low-quality models (default: 2) */
  lowQualityToleranceMultiplier: number;
}

/**
 * Chain validation result from post-selection analysis
 */
export interface ChainValidationResult {
  /** Overall confidence score 0-100% */
  overallConfidence: number;
  /** List of suspicious joints with issues */
  suspiciousJoints: SuspiciousJoint[];
  /** Recommendations for improving selection */
  recommendations: string[];
  /** Whether the chain passes validation */
  isValid: boolean;
}

/**
 * A suspicious joint detected during chain validation
 */
export interface SuspiciousJoint {
  /** First element ID */
  element1Id: string;
  /** Second element ID */
  element2Id: string;
  /** Index in the chain */
  jointIndex: number;
  /** List of issues detected */
  issues: string[];
  /** Confidence penalty from this joint */
  confidencePenalty: number;
}

/**
 * Data quality tier based on available connection/spatial data
 * Used for adaptive preset selection
 */
export type DataQualityTier = 'excellent' | 'good' | 'fair' | 'poor';

/**
 * Model source type - determines data characteristics
 */
export type ModelSourceType = 'fabrication' | 'standard' | 'legacy';

/**
 * Model quality metrics calculated during index build
 */
export interface ModelQualityMetrics {
  /** Percentage of elements with explicit connection data (0-100) */
  connectionDataCoverage: number;
  /** Percentage of elements with real (not computed) bounding boxes (0-100) */
  bboxReliability: number;
  /** Percentage of elements with system template assigned (0-100) */
  systemTemplateConsistency: number;
  /** Average element size in model units */
  averageElementSize: number;
  /** Overall quality score (0-100) */
  overallQuality: number;
  /** Quality tier: 'excellent' | 'good' | 'fair' | 'poor' */
  qualityTier: DataQualityTier;
  /** Model source type for preset selection */
  modelSource: ModelSourceType;
  /** Whether model has fabrication-specific data (C1/C2 connectors, eM_Origin) */
  hasFabricationData: boolean;
  /** Percentage of elements with System Name (pipes) */
  systemNameCoverage: number;
  /** Percentage of elements with connector endpoint data (C1/C2) */
  connectorEndpointCoverage: number;
}

/**
 * Complete configuration for connected element selection
 */
export interface ConnectedSelectionConfig {
  /** Tier enable/disable toggles */
  tiers: SelectionTierConfig;
  /** Distance tolerances for each tier */
  tolerances: SelectionToleranceConfig;
  /** Scoring weights for candidate ranking */
  scoring: SelectionScoringConfig;
  /** Behavior limits */
  behavior: SelectionBehaviorConfig;
  /** Boundary delimiters - where to stop selection */
  boundaries: SelectionBoundaryConfig;
  /** Branch handling - how to handle Tee/junction elements */
  branches: SelectionBranchConfig;
  /** Selection mode - how R/T keys interact */
  selectionMode: SelectionModeConfig;
  /** Auto propose assembly settings */
  autoPropose: AutoProposeConfig;
  /** Geometric analysis settings - shape and alignment improvements */
  geometry: SelectionGeometryConfig;
  /** Validation settings - post-selection quality checks */
  validation: SelectionValidationConfig;
  /** Strategy settings - algorithm behavior */
  strategy: SelectionStrategyConfig;
}

/**
 * Available preset names for domain-specific configurations
 * 'auto' - Automatically detects the appropriate preset from the selected element
 */
export type SelectionPresetName = 'auto' | 'pipes' | 'conduits' | 'ducts' | 'custom';

/**
 * Deep partial type for updating nested config properties
 */
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

/**
 * Default scoring weights used across all presets
 */
export const DEFAULT_SCORING_CONFIG: SelectionScoringConfig = {
  directionAlignment: 50,
  sizeMatchExact: 30,
  sizeMatchClose: 10,
  categoryCompatible: 100,
  isFittingBonus: 50,
  serviceTypeMatch: 30,
  directionPreference: 20,
  baseScoreTier4: 300,
  distancePenaltyFactor: 0.5,
};

/**
 * Default tier configuration - all tiers enabled
 */
export const DEFAULT_TIER_CONFIG: SelectionTierConfig = {
  enableTier1: true,
  enableTier2: true,
  enableTier3: true,
  enableTier4: true,
};

/**
 * Default tolerance configuration
 */
export const DEFAULT_TOLERANCE_CONFIG: SelectionToleranceConfig = {
  tier2Proximity: 10,
  tier3BoundingBox: 50,
  tier4Strict: 20,
};

/**
 * Default behavior configuration
 */
export const DEFAULT_BEHAVIOR_CONFIG: SelectionBehaviorConfig = {
  maxElementsSelectAll: 500,
  maxIterationsConstrained: 100,
};

/**
 * Default boundary configuration - conservative settings for safety
 */
export const DEFAULT_BOUNDARY_CONFIG: SelectionBoundaryConfig = {
  stopAtEquipment: true,
  stopAtIsolation: false,
  stopAtSizeChange: false,
  sizeChangeThreshold: 2,
  stopAtSystemChange: false,
  stopAtDomainChange: true,
};

/**
 * Default branch configuration
 */
export const DEFAULT_BRANCH_CONFIG: SelectionBranchConfig = {
  mode: 'followMain',
  preferLargestDiameter: true,
};

/**
 * Default selection mode configuration - independent mode (R/T work separately)
 */
export const DEFAULT_SELECTION_MODE_CONFIG: SelectionModeConfig = {
  mode: 'independent',
};

/**
 * Default geometry configuration - all geometric improvements enabled
 */
export const DEFAULT_GEOMETRY_CONFIG: SelectionGeometryConfig = {
  enableCollinearity: true,
  collinearityBonus: 100,
  perpendicularPenalty: -100,
  enableShapeClassification: true,
  shapeLinearThreshold: 3,
  shapeMatchBonus: 50,
  shapeMismatchPenalty: -50,
  enableCrossSectionValidation: true,
  crossSectionMatchBonus: 150,
  crossSectionMismatchPenalty: -300,
};

/**
 * Default validation configuration - validation enabled with reasonable thresholds
 */
export const DEFAULT_VALIDATION_CONFIG: SelectionValidationConfig = {
  enablePostValidation: true,
  gapWarningThreshold: 100,
  angleWarningThreshold: 5,
  warnOnSizeDiscontinuity: true,
  warnOnSystemChange: true,
};

/**
 * Default strategy configuration - look-ahead enabled at depth 1
 */
export const DEFAULT_STRATEGY_CONFIG: SelectionStrategyConfig = {
  lookAheadDepth: 1,
  enableAdaptiveTolerances: true,
  strictToleranceQualityThreshold: 80,
  lowQualityToleranceMultiplier: 2,
};

/**
 * Assembly size presets for auto propose
 */
export type AssemblySizePreset = 'small' | 'medium' | 'large' | 'custom';

/**
 * Growth direction for auto propose
 */
export type AutoProposeDirection = 'forward' | 'backward' | 'auto' | 'bidirectional';

/**
 * Auto propose configuration
 */
export interface AutoProposeConfig {
  /** Assembly size preset */
  sizePreset: AssemblySizePreset;
  /** Maximum number of elements in a proposed assembly */
  maxElements: number;
  /** Maximum length in model units */
  maxLength: number;
  /** Maximum width in model units */
  maxWidth: number;
  /** Maximum height in model units */
  maxHeight: number;
  /** Whether to stop at natural break points (valves, flanges, etc.) */
  respectBreakPoints: boolean;
  /** Growth direction: forward, backward, auto-detect, or bidirectional (legacy) */
  growthDirection: AutoProposeDirection;
  /** Whether to stop when hitting a Tee/branch point */
  stopAtBranches: boolean;
}

/**
 * Default auto propose configuration - small spool, linear selection
 */
export const DEFAULT_AUTO_PROPOSE_CONFIG: AutoProposeConfig = {
  sizePreset: 'small',
  maxElements: 30,
  maxLength: 3000,   // ~10ft
  maxWidth: 1200,    // ~4ft
  maxHeight: 1200,   // ~4ft
  respectBreakPoints: true,
  growthDirection: 'auto',      // Auto-detect best direction
  stopAtBranches: true,         // Stop at Tees for linear selection
};

/**
 * Small spool auto propose settings
 */
export const SMALL_SPOOL_AUTO_PROPOSE: AutoProposeConfig = {
  sizePreset: 'small',
  maxElements: 30,
  maxLength: 3000,
  maxWidth: 1200,
  maxHeight: 1200,
  respectBreakPoints: true,
  growthDirection: 'auto',
  stopAtBranches: true,
};

/**
 * Medium spool auto propose settings
 */
export const MEDIUM_SPOOL_AUTO_PROPOSE: AutoProposeConfig = {
  sizePreset: 'medium',
  maxElements: 60,
  maxLength: 6000,
  maxWidth: 1800,
  maxHeight: 1800,
  respectBreakPoints: true,
  growthDirection: 'auto',
  stopAtBranches: true,
};

/**
 * Large/trailer auto propose settings
 */
export const LARGE_SPOOL_AUTO_PROPOSE: AutoProposeConfig = {
  sizePreset: 'large',
  maxElements: 150,
  maxLength: 16000,
  maxWidth: 2500,
  maxHeight: 2700,
  respectBreakPoints: false,
  growthDirection: 'bidirectional',  // Large assemblies can span branches
  stopAtBranches: false,
};
