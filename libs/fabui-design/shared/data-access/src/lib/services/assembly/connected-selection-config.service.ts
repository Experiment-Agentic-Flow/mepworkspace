/**
 * Connected Selection Configuration Service
 *
 * Manages runtime configuration for the connected element selection feature.
 * Provides preset configurations and allows fine-tuning of parameters.
 * 
 * Supports auto-detection mode that adapts settings based on the selected element's
 * domain (Pipe, Duct, Electrical) - making the selection smart and adaptive to
 * the 3D selection rather than requiring manual preset selection.
 */

import { Injectable, signal, computed } from '@angular/core';
import {
  ConnectedSelectionConfig,
  SelectionPresetName,
  DeepPartial,
  DataQualityTier,
  ModelSourceType,
} from '../../models/connected-selection-config.model';
import {
  SELECTION_PRESETS,
  DEFAULT_PRESET,
  PRESET_DISPLAY_NAMES,
  PRESET_DESCRIPTIONS,
  PIPES_PRESET,
  CONDUITS_PRESET,
  DUCTS_PRESET,
  QUALITY_ADJUSTMENTS,
  SOURCE_ADJUSTMENTS,
  DOMAIN_QUALITY_ADJUSTMENTS,
} from './selection-presets';

/**
 * Domain types that can be detected from elements
 */
export type DetectedDomain = 'pipe' | 'duct' | 'electrical' | 'unknown';

/**
 * Deep merge utility for nested config updates
 */
function deepMerge<T extends object>(target: T, source: DeepPartial<T>): T {
  const result = { ...target };

  for (const key of Object.keys(source) as Array<keyof T>) {
    const sourceValue = source[key];
    const targetValue = target[key];

    if (
      sourceValue !== undefined &&
      typeof sourceValue === 'object' &&
      sourceValue !== null &&
      !Array.isArray(sourceValue) &&
      typeof targetValue === 'object' &&
      targetValue !== null
    ) {
      // Recursively merge nested objects
      result[key] = deepMerge(targetValue as object, sourceValue as DeepPartial<object>) as T[keyof T];
    } else if (sourceValue !== undefined) {
      result[key] = sourceValue as T[keyof T];
    }
  }

  return result;
}

/**
 * Deep equality check for config comparison
 */
function deepEqual<T>(a: T, b: T): boolean {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object') return false;
  if (a === null || b === null) return false;

  const keysA = Object.keys(a) as Array<keyof T>;
  const keysB = Object.keys(b) as Array<keyof T>;

  if (keysA.length !== keysB.length) return false;

  for (const key of keysA) {
    if (!deepEqual(a[key], b[key])) return false;
  }

  return true;
}

@Injectable({ providedIn: 'root' })
export class ConnectedSelectionConfigService {
  // ============================================
  // PRIVATE STATE
  // ============================================

  /** Current configuration (mutable internally) */
  private readonly _config = signal<ConnectedSelectionConfig>(
    structuredClone(SELECTION_PRESETS[DEFAULT_PRESET])
  );

  /** Current preset name (user's selection) */
  private readonly _currentPreset = signal<SelectionPresetName>(DEFAULT_PRESET);

  /** Detected domain when in auto mode */
  private readonly _detectedDomain = signal<DetectedDomain>('unknown');

  // ============================================
  // UI STATE (persists across component recreation)
  // ============================================
  
  /** Selection settings panel expanded state */
  private readonly _settingsExpanded = signal<boolean>(false);
  
  /** Advanced settings section expanded state */
  private readonly _advancedExpanded = signal<boolean>(false);
  
  /** Model analysis panel visibility */
  private readonly _showAnalysis = signal<boolean>(false);

  // ============================================
  // PUBLIC SIGNALS (Readonly)
  // ============================================

  /** Current configuration (readonly for consumers) */
  readonly config = this._config.asReadonly();
  
  /** Selection settings panel expanded state (for UI persistence) */
  readonly settingsExpanded = this._settingsExpanded.asReadonly();
  
  /** Advanced settings section expanded state (for UI persistence) */
  readonly advancedExpanded = this._advancedExpanded.asReadonly();
  
  /** Model analysis panel visibility (for UI persistence) */
  readonly showAnalysis = this._showAnalysis.asReadonly();

  /** Current preset name (what user selected) */
  readonly currentPreset = this._currentPreset.asReadonly();

  /** Detected domain when in auto mode */
  readonly detectedDomain = this._detectedDomain.asReadonly();

  /** Whether auto-detection is active */
  readonly isAutoMode = computed(() => this._currentPreset() === 'auto');

  /** 
   * Effective preset - the actual preset being used
   * When in auto mode, returns the detected domain's preset
   * Otherwise returns the user's selected preset
   */
  readonly effectivePreset = computed((): SelectionPresetName => {
    if (this._currentPreset() !== 'auto') {
      return this._currentPreset();
    }
    // Map detected domain to preset
    switch (this._detectedDomain()) {
      case 'pipe': return 'pipes';
      case 'duct': return 'ducts';
      case 'electrical': return 'conduits';
      default: return 'pipes'; // Default fallback for unknown
    }
  });

  /** Whether the current config has been modified from the preset defaults */
  readonly isModified = computed(() => {
    const presetConfig = SELECTION_PRESETS[this._currentPreset()];
    return !deepEqual(this._config(), presetConfig);
  });

  /** Human-readable name of the current preset */
  readonly currentPresetDisplayName = computed(() => {
    if (this._currentPreset() === 'auto') {
      const domain = this._detectedDomain();
      if (domain !== 'unknown') {
        const domainName = domain === 'pipe' ? 'Pipes' : 
                          domain === 'duct' ? 'Ducts' : 
                          domain === 'electrical' ? 'Conduits' : '';
        return `Auto (${domainName})`;
      }
      return 'Auto-Detect';
    }
    return PRESET_DISPLAY_NAMES[this._currentPreset()];
  });

  /** Description of the current preset */
  readonly currentPresetDescription = computed(() => {
    return PRESET_DESCRIPTIONS[this._currentPreset()];
  });

  // ============================================
  // COMPUTED SHORTCUTS (Convenience accessors)
  // ============================================

  /** Tier configuration */
  readonly tiers = computed(() => this._config().tiers);

  /** Tolerance configuration */
  readonly tolerances = computed(() => this._config().tolerances);

  /** Scoring configuration */
  readonly scoring = computed(() => this._config().scoring);

  /** Behavior configuration */
  readonly behavior = computed(() => this._config().behavior);

  /** Boundary configuration */
  readonly boundaries = computed(() => this._config().boundaries);

  /** Branch handling configuration */
  readonly branches = computed(() => this._config().branches);

  /** Selection mode configuration */
  readonly selectionMode = computed(() => this._config().selectionMode);

  /** Auto propose configuration */
  readonly autoPropose = computed(() => this._config().autoPropose);

  /** Geometry configuration - shape and alignment analysis */
  readonly geometry = computed(() => this._config().geometry);

  /** Validation configuration - post-selection quality checks */
  readonly validation = computed(() => this._config().validation);

  /** Strategy configuration - algorithm behavior */
  readonly strategy = computed(() => this._config().strategy);

  // ============================================
  // PUBLIC METHODS
  // ============================================

  /**
   * Apply a named preset, replacing the current configuration
   * @param preset The preset name to apply
   */
  applyPreset(preset: SelectionPresetName): void {
    this._currentPreset.set(preset);
    
    // For auto preset, start with default config (will be updated when element is selected)
    if (preset === 'auto') {
      this._detectedDomain.set('unknown');
      this._config.set(structuredClone(SELECTION_PRESETS['pipes'])); // Default to pipes until detection
      console.log(`[SelectionConfig] Applied preset: Auto-Detect (will adapt to selection)`);
    } else {
      this._config.set(structuredClone(SELECTION_PRESETS[preset]));
      console.log(`[SelectionConfig] Applied preset: ${PRESET_DISPLAY_NAMES[preset]}`);
    }
  }

  /**
   * Apply auto-detected settings based on element domain
   * Called by the selection service when it detects the element type
   * 
   * @param domain The detected domain from the selected element
   * @param category Optional category string for more precise detection
   */
  applyAutoDetectedSettings(domain: DetectedDomain, category?: string): void {
    // Delegate to the enhanced method with default quality values
    this.applyAutoDetectedSettingsWithQuality(domain, 'good', 'standard', false, category);
  }

  /**
   * Apply auto-detected settings based on element domain AND data quality
   * This is the enhanced auto-detection that considers model quality metrics
   * 
   * @param domain The detected domain from the selected element
   * @param dataQuality The detected data quality tier
   * @param modelSource The detected model source type
   * @param hasFabricationData Whether model has fabrication-specific data
   * @param category Optional category string for more precise detection
   */
  applyAutoDetectedSettingsWithQuality(
    domain: DetectedDomain,
    dataQuality: DataQualityTier,
    modelSource: ModelSourceType,
    hasFabricationData: boolean,
    category?: string
  ): void {
    // Only apply if in auto mode
    if (this._currentPreset() !== 'auto') {
      console.log(`[SelectionConfig] Not in auto mode, ignoring auto-detection`);
      return;
    }

    this._detectedDomain.set(domain);

    // Step 1: Select base preset based on domain
    let baseConfig: ConnectedSelectionConfig;
    let presetName: string;

    switch (domain) {
      case 'pipe':
        baseConfig = PIPES_PRESET;
        presetName = 'Pipes';
        break;
      case 'duct':
        baseConfig = DUCTS_PRESET;
        presetName = 'Ducts';
        break;
      case 'electrical':
        baseConfig = CONDUITS_PRESET;
        presetName = 'Conduits';
        break;
      default:
        baseConfig = PIPES_PRESET;
        presetName = 'Pipes (fallback)';
    }

    // Start with a deep clone of the base preset
    let finalConfig = structuredClone(baseConfig);

    // Step 2: Apply quality-tier adjustments
    const qualityAdjustment = QUALITY_ADJUSTMENTS[dataQuality];
    if (qualityAdjustment) {
      finalConfig = deepMerge(finalConfig, qualityAdjustment);
    }

    // Step 3: Apply model source adjustments
    const sourceAdjustment = SOURCE_ADJUSTMENTS[modelSource];
    if (sourceAdjustment && Object.keys(sourceAdjustment).length > 0) {
      finalConfig = deepMerge(finalConfig, sourceAdjustment);
    }

    // Step 4: Apply domain-specific quality adjustments
    const domainQualityKey = this.getDomainQualityKey(domain, dataQuality, hasFabricationData);
    const domainQualityAdjustment = DOMAIN_QUALITY_ADJUSTMENTS[domainQualityKey as keyof typeof DOMAIN_QUALITY_ADJUSTMENTS];
    if (domainQualityAdjustment) {
      finalConfig = deepMerge(finalConfig, domainQualityAdjustment);
    }

    // Apply the final merged config
    this._config.set(finalConfig);
    
    console.log(
      `[SelectionConfig] Auto-detected: ${presetName} ` +
      `(quality: ${dataQuality}, source: ${modelSource}, fabrication: ${hasFabricationData})`
    );
    console.log(`[SelectionConfig] Applied adjustments: quality=${dataQuality}, source=${modelSource}, domainKey=${domainQualityKey}`);
  }

  /**
   * Get the domain-quality key for looking up domain-specific adjustments
   */
  private getDomainQualityKey(
    domain: DetectedDomain,
    dataQuality: DataQualityTier,
    hasFabricationData: boolean
  ): string {
    switch (domain) {
      case 'pipe':
        return dataQuality === 'excellent' || dataQuality === 'good' 
          ? 'pipes_excellent' 
          : 'pipes_poor';
      case 'duct':
        return hasFabricationData 
          ? 'ducts_fabrication' 
          : 'ducts_standard';
      case 'electrical':
        return dataQuality === 'excellent' || dataQuality === 'good'
          ? 'conduits_good'
          : 'conduits_poor';
      default:
        return 'pipes_excellent';
    }
  }

  /**
   * Clear auto-detection state (called when selection is cleared)
   */
  clearAutoDetection(): void {
    if (this._currentPreset() === 'auto') {
      this._detectedDomain.set('unknown');
      // Reset to default pipes config until next selection
      this._config.set(structuredClone(SELECTION_PRESETS['pipes']));
      console.log(`[SelectionConfig] Auto-detection cleared, reset to default`);
    }
  }

  /**
   * Update specific configuration values without changing the preset
   * Supports nested partial updates (e.g., { tolerances: { tier2Proximity: 15 } })
   * @param partial Partial configuration to merge
   */
  updateConfig(partial: DeepPartial<ConnectedSelectionConfig>): void {
    this._config.update(current => deepMerge(current, partial));
    
    // Log detailed feedback for geometry/validation/strategy changes
    if (partial.geometry) {
      this.logGeometryConfigChange(partial.geometry);
    }
    if (partial.validation) {
      this.logValidationConfigChange(partial.validation);
    }
    if (partial.strategy) {
      this.logStrategyConfigChange(partial.strategy);
    }
    
    // General log for other changes
    const otherKeys = Object.keys(partial).filter(
      k => !['geometry', 'validation', 'strategy'].includes(k)
    );
    if (otherKeys.length > 0) {
      console.log('[SelectionConfig] Updated:', otherKeys.join(', '));
    }
  }

  /**
   * Log geometry configuration changes with clear feedback
   */
  private logGeometryConfigChange(geometryPartial: DeepPartial<ConnectedSelectionConfig['geometry']>): void {
    const config = this._config().geometry;
    const changes: string[] = [];
    
    if ('enableCollinearity' in geometryPartial) {
      changes.push(`Chain Direction Preference: ${config.enableCollinearity ? 'ON' : 'OFF'}`);
    }
    if ('enableShapeClassification' in geometryPartial) {
      changes.push(`Shape Classification: ${config.enableShapeClassification ? 'ON' : 'OFF'}`);
    }
    if ('enableCrossSectionValidation' in geometryPartial) {
      changes.push(`Cross-Section Validation: ${config.enableCrossSectionValidation ? 'ON' : 'OFF'}`);
    }
    if ('collinearityBonus' in geometryPartial) {
      changes.push(`Collinearity Bonus: ${config.collinearityBonus}`);
    }
    
    if (changes.length > 0) {
      console.log(`[SelectionConfig] Geometry: ${changes.join(', ')}`);
      console.log('[SelectionConfig] Note: Geometry features apply to Tier 3/4 scoring and chain validation');
    }
  }

  /**
   * Log validation configuration changes with clear feedback
   */
  private logValidationConfigChange(validationPartial: DeepPartial<ConnectedSelectionConfig['validation']>): void {
    const config = this._config().validation;
    const changes: string[] = [];
    
    if ('enablePostValidation' in validationPartial) {
      changes.push(`Post-Selection Validation: ${config.enablePostValidation ? 'ON' : 'OFF'}`);
    }
    if ('gapWarningThreshold' in validationPartial) {
      changes.push(`Gap Warning: ${config.gapWarningThreshold}mm`);
    }
    if ('angleWarningThreshold' in validationPartial) {
      changes.push(`Angle Warning: ${config.angleWarningThreshold}°`);
    }
    
    if (changes.length > 0) {
      console.log(`[SelectionConfig] Validation: ${changes.join(', ')}`);
      console.log('[SelectionConfig] Note: Validation runs after every selection to report confidence');
    }
  }

  /**
   * Log strategy configuration changes with clear feedback
   */
  private logStrategyConfigChange(strategyPartial: DeepPartial<ConnectedSelectionConfig['strategy']>): void {
    const config = this._config().strategy;
    const changes: string[] = [];
    
    if ('lookAheadDepth' in strategyPartial) {
      const depthLabels = { 0: 'Disabled', 1: '1 step', 2: '2 steps' };
      changes.push(`Look-Ahead: ${depthLabels[config.lookAheadDepth] || config.lookAheadDepth}`);
    }
    if ('enableAdaptiveTolerances' in strategyPartial) {
      changes.push(`Adaptive Tolerances: ${config.enableAdaptiveTolerances ? 'ON' : 'OFF'}`);
    }
    
    if (changes.length > 0) {
      console.log(`[SelectionConfig] Strategy: ${changes.join(', ')}`);
    }
  }

  /**
   * Reset the configuration to the current preset's defaults
   */
  resetToPreset(): void {
    this._config.set(structuredClone(SELECTION_PRESETS[this._currentPreset()]));
    console.log(`[SelectionConfig] Reset to preset: ${PRESET_DISPLAY_NAMES[this._currentPreset()]}`);
  }

  /**
   * Get all available preset names
   */
  getAvailablePresets(): SelectionPresetName[] {
    return Object.keys(SELECTION_PRESETS) as SelectionPresetName[];
  }

  /**
   * Get display name for a preset
   */
  getPresetDisplayName(preset: SelectionPresetName): string {
    return PRESET_DISPLAY_NAMES[preset];
  }

  /**
   * Get description for a preset
   */
  getPresetDescription(preset: SelectionPresetName): string {
    return PRESET_DESCRIPTIONS[preset];
  }

  /**
   * Export current configuration as JSON (for debugging/saving)
   */
  exportConfig(): string {
    return JSON.stringify(
      {
        preset: this._currentPreset(),
        config: this._config(),
        isModified: this.isModified(),
      },
      null,
      2
    );
  }

  /**
   * Import configuration from JSON
   * @param json JSON string from exportConfig()
   */
  importConfig(json: string): void {
    try {
      const data = JSON.parse(json);
      if (data.preset && data.config) {
        this._currentPreset.set(data.preset);
        this._config.set(data.config);
        console.log('[SelectionConfig] Configuration imported');
      }
    } catch (error) {
      console.error('[SelectionConfig] Failed to import configuration:', error);
    }
  }

  // ============================================
  // UI STATE METHODS (for persistence)
  // ============================================

  /**
   * Set selection settings panel expanded state
   */
  setSettingsExpanded(expanded: boolean): void {
    this._settingsExpanded.set(expanded);
  }

  /**
   * Set advanced settings section expanded state
   */
  setAdvancedExpanded(expanded: boolean): void {
    this._advancedExpanded.set(expanded);
  }

  /**
   * Set model analysis panel visibility
   */
  setShowAnalysis(show: boolean): void {
    this._showAnalysis.set(show);
  }
}
