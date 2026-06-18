import { TestBed } from '@angular/core/testing';
import {
  FeatureVisibilityService,
  FLAG_DEFS,
  FeatureFlagKey,
  EXTERNAL_PRESET_ID,
  generatePresetSummary,
  getParentFlag,
} from './feature-visibility.service';
import { resolveEnvironmentMode, resolvePlatformEnvironmentType } from '../helpers/environment-mode.helper';

describe('FeatureVisibilityService', () => {
  const expectedFlagKeys: FeatureFlagKey[] = [
    'viewer3d',
    'shopFloor',
    'shopFloorKanban',
    'shopFloorFocusView',
    'shopFloorFiltersPanel',
    'focus',
    'uiComponentsDemo',
    'featureVisibilityControls',
    'homePage',
    'homeStats',
    'homeActiveProjects',
    'homeActiveWorkPackages',
    'homeIssuesWidget',
    'homeIssuesContent',
    'navbarNotifications',
    'projectsPage',
    'projectCreate',
    'projectWizardIntegrations',
    'projectWizardTags',
    'projectWizardLocation',
    'projectWizardContacts',
    'projectWizardDecisionPage',
    'projectWizardConnectExisting',
    'projectCorsaViews',
    'projectFilesTab',
    'projectActivityTab',
    'projectInfoPanel',
    'projectDashboardStats',
    'projectDashboardWorkPackages',
    'projectDashboard3dModels',
    'projectEdit',
    'projectSettings',
    'projectSettingsGeneral',
    'projectSettingsLocation',
    'projectSettingsKeyContacts',
    'projectSettingsTags',
    'projectSettingsMoreDetails',
    'projectSettingsNotifications',
    'projectSettingsDangerZone',
    'projectSettingsIntegrations',
    'projectsFilterBar',
    'projectsCardView',
    'projectsTableView',
    'projectsSideFilters',
    'projectsSettings',
    'projectsCardEdit',
    'projectsCardPreview',
    'workPackagesPage',
    'workPackagesBoardView',
    'workPackagesReleaseToShop',
    'workPackagesCreate',
    'workPackagesFilterToolbar',
    'workPackagesTableView',
    'workPackagesFilterBar',
    'workPackagesSettingsToolbar',
    'workPackagesEdit',
    'workPackagesDelete',
    'settingsPage',
    'settingsShopSetup',
    'settingsUsersRoles',
    'settingsAiConfig',
    'settingsIntegrations',
    'settingsTagStorybook',
    'settingsDevPreferences',
    'settingsProfile',
    'settingsPreferences',
    'settingsNotifications',
    'settingsSecurity',
    'settingsShopStructure',
    'settingsRoutingRules',
    'settingsTeamMembers',
    'settingsWorkflows',
    'settingsUsers',
    'settingsRolesPermissions',
    'settingsPermissionsMatrix',
    'settingsLicensing',
    'settingsCadBim',
    'settingsTrimbleConnect',
    'settingsProjectSight',
    'settingsAiFeatures',
    'settingsAiBehavior',
    'settingsAiTraining',
    'settingsAiApi',
    'settingsBackupRecovery',
    'viewerBomTab',
    'viewerFiltersTab',
    'viewerAppearanceTab',
    'viewerAssembliesPanel',
    'viewerWorkPackagesPanel',
    'viewerProjectDataPanel',
    'viewerModelIngestion',
  ];

  let service: FeatureVisibilityService;

  const createService = (): FeatureVisibilityService => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    return TestBed.inject(FeatureVisibilityService);
  };

  beforeEach(() => {
    localStorage.clear();
    service = createService();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  it('should include the complete feature flag registry', () => {
    expect(FLAG_DEFS.length).toBeGreaterThan(90);
    for (const key of expectedFlagKeys) {
      expect(FLAG_DEFS.some((flag) => flag.key === key)).toBe(true);
    }
  });

  it('should expose visibility signals for every registered key', () => {
    for (const key of expectedFlagKeys) {
      const signalRef = service.isVisible(key);
      expect(typeof signalRef()).toBe('boolean');
    }
  });

  it('should expose stable per-key visibility signals', () => {
    const first = service.isVisible('shopFloor');
    const second = service.isVisible('shopFloor');
    expect(first).toBe(second);
  });

  it('should expose parent flag metadata helpers', () => {
    expect(getParentFlag('viewerBomTab')).toBe('viewer3d');
    expect(getParentFlag('homeStats')).toBe('homePage');
    expect(service.getParentFlag('projectWizardConnectExisting')).toBe('projectWizardDecisionPage');
    expect(service.getParentFlag('projectCreate')).toBe('projectsPage');
  });

  it('should mark internal mode features visible by default', () => {
    if (!service.canUseLocalOverrides) return;
    expect(service.isVisible('viewer3d')()).toBe(true);
  });

  it('should enable preview external mode', () => {
    if (!service.canUseLocalOverrides) return;
    service.enableExternalPreview(true);
    expect(service.isPreviewExternalMode()).toBe(true);
    expect(service.isExternalMode()).toBe(true);
  });

  it('should apply and clear per-feature overrides', () => {
    if (!service.canUseLocalOverrides) return;

    service.setOverride('viewer3d', false);
    expect(service.isVisible('viewer3d')()).toBe(false);

    service.clearOverride('viewer3d');
    expect(service.isVisible('viewer3d')()).toBe(true);
  });

  it('should reset all local overrides', () => {
    if (!service.canUseLocalOverrides) return;

    service.enableExternalPreview(true);
    service.setOverride('viewer3d', true);
    expect(service.hasAnyOverrides()).toBe(true);

    service.resetToEnvironmentDefaults();
    expect(service.isPreviewExternalMode()).toBe(false);
    expect(service.hasAnyOverrides()).toBe(false);
  });

  it('should expose available presets', () => {
    const presetIds = service.getPresets().map((preset) => preset.id);
    expect(presetIds).toEqual(['internal-all', 'may26-shareout', 'developer-default']);
    expect(service.presets().map((preset) => preset.id)).toEqual(['internal-all', 'may26-shareout', 'developer-default']);
  });

  it('should apply preset overrides deterministically', () => {
    if (!service.canUseLocalOverrides) return;

    service.applyPreset('may26-shareout');
    expect(service.activePreset()?.id).toBe('may26-shareout');
    expect(service.isVisible('viewer3d')()).toBe(true);
    expect(service.isVisible('uiComponentsDemo')()).toBe(false);
    expect(service.isVisible('settingsAiConfig')()).toBe(false);
    expect(service.isVisible('featureVisibilityControls')()).toBe(false);
    expect(service.isActivePresetCustomized()).toBe(false);
  });

  it('should force child flags off when their parent is disabled', () => {
    if (!service.canUseLocalOverrides) return;

    service.setOverride('viewer3d', false);
    service.setOverride('viewerBomTab', true);

    expect(service.isVisible('viewer3d')()).toBe(false);
    expect(service.isVisible('viewerBomTab')()).toBe(false);
  });

  it('should expose disabled-state helper for dependent flags', () => {
    if (!service.canUseLocalOverrides) return;

    expect(service.isParentDisabled('homeStats')).toBe(false);
    service.setOverride('viewer3d', false);
    expect(service.isParentDisabled('viewerBomTab')).toBe(true);
  });

  it('should enforce multi-level cascading for wizard dependencies', () => {
    if (!service.canUseLocalOverrides) return;

    service.setOverride('projectCreate', false);
    service.setOverride('projectWizardDecisionPage', true);
    service.setOverride('projectWizardConnectExisting', true);

    expect(service.isVisible('projectCreate')()).toBe(false);
    expect(service.isVisible('projectWizardDecisionPage')()).toBe(false);
    expect(service.isVisible('projectWizardConnectExisting')()).toBe(false);
  });

  it('should restore child visibility when parent is re-enabled', () => {
    if (!service.canUseLocalOverrides) return;

    service.setOverride('viewerBomTab', true);
    service.setOverride('viewer3d', false);
    expect(service.isVisible('viewerBomTab')()).toBe(false);

    service.setOverride('viewer3d', true);
    expect(service.isVisible('viewerBomTab')()).toBe(true);
  });

  it('should ignore direct overrides for feature visibility controls and follow preset values', () => {
    if (!service.canUseLocalOverrides) return;
    service.setOverride('featureVisibilityControls', false);
    expect(service.isVisible('featureVisibilityControls')()).toBe(true);
    service.applyPreset('may26-shareout');
    expect(service.isVisible('featureVisibilityControls')()).toBe(false);
  });

  it('should persist and hydrate active preset state', () => {
    if (!service.canUseLocalOverrides) return;

    service.setActivePreset('internal-all');
    expect(localStorage.getItem('fabui_feature_visibility_active_preset')).toBe('internal-all');

    service = createService();
    expect(service.activePreset()?.id).toBe('internal-all');
  });

  it('should mark preset as customized after manual toggle', () => {
    if (!service.canUseLocalOverrides) return;

    service.applyPreset('internal-all');
    expect(service.isActivePresetCustomized()).toBe(false);

    service.setOverride('viewer3d', false);
    expect(service.isActivePresetCustomized()).toBe(true);
  });

  it('should save current toggles to active preset definition', () => {
    if (!service.canUseLocalOverrides) return;

    service.applyPreset('may26-shareout');
    expect(service.isVisible('uiComponentsDemo')()).toBe(false);
    service.setOverride('uiComponentsDemo', true);
    expect(service.isActivePresetCustomized()).toBe(true);

    service.saveCurrentStateToPreset('may26-shareout');
    service.resetToEnvironmentDefaults();
    service.applyPreset('may26-shareout');
    expect(service.isVisible('uiComponentsDemo')()).toBe(true);
  });

  it('should reset edited preset back to default definition', () => {
    if (!service.canUseLocalOverrides) return;

    service.applyPreset('may26-shareout');
    service.setOverride('uiComponentsDemo', true);
    service.saveCurrentStateToPreset('may26-shareout');
    service.resetPresetToDefault('may26-shareout');

    service.resetToEnvironmentDefaults();
    service.applyPreset('may26-shareout');
    expect(service.isVisible('uiComponentsDemo')()).toBe(false);
  });

  it('should persist edited preset definitions', () => {
    if (!service.canUseLocalOverrides) return;
    service.applyPreset('may26-shareout');
    service.setOverride('uiComponentsDemo', true);
    service.saveCurrentStateToPreset('may26-shareout');
    expect(localStorage.getItem('fabui_feature_visibility_preset_definitions')).toContain('may26-shareout');

    service = createService();
    service.applyPreset('may26-shareout');
    expect(service.isVisible('uiComponentsDemo')()).toBe(true);
  });

  it('should hydrate edited preset definitions with safe fallback values', () => {
    if (!service.canUseLocalOverrides) return;
    localStorage.setItem(
      'fabui_feature_visibility_preset_definitions',
      JSON.stringify([
        {
          id: 'may26-shareout',
          label: 'Custom May26',
          description: 'Custom description',
          overrides: { projectCreate: true, viewer3d: true },
        },
      ])
    );
    service = createService();
    service.applyPreset('may26-shareout');
    expect(service.activePreset()?.label).toBe('Custom May26');
    expect(service.isVisible('projectCreate')()).toBe(true);
    // Unspecified keys fall back to default preset definition values.
    expect(typeof service.isVisible('viewerModelIngestion')()).toBe('boolean');
  });

  it('should ignore invalid preset definition payloads', () => {
    if (!service.canUseLocalOverrides) return;
    localStorage.setItem('fabui_feature_visibility_preset_definitions', '{bad-json');
    service = createService();
    expect(service.getPresets().map((p) => p.id)).toEqual(['internal-all', 'may26-shareout', 'developer-default']);

    localStorage.setItem('fabui_feature_visibility_preset_definitions', JSON.stringify({ nope: true }));
    service = createService();
    expect(service.getPresets().map((p) => p.id)).toEqual(['internal-all', 'may26-shareout', 'developer-default']);
  });

  it('should ignore preset definitions containing unknown override keys', () => {
    if (!service.canUseLocalOverrides) return;
    localStorage.setItem(
      'fabui_feature_visibility_preset_definitions',
      JSON.stringify([
        {
          id: 'internal-all',
          overrides: { viewer3d: true, unknownFlag: false },
        },
      ])
    );
    service = createService();
    service.applyPreset('internal-all');
    expect(service.isVisible('viewer3d')()).toBe(true);
  });

  it('should ignore preset-edit operations when local overrides are disabled', () => {
    const setItemSpy = jest.spyOn(Storage.prototype, 'setItem');
    setItemSpy.mockClear();
    (service as any).canUseLocalOverrides = false;
    service.saveCurrentStateToPreset('internal-all');
    service.resetPresetToDefault('internal-all');
    expect(setItemSpy).not.toHaveBeenCalled();
  });

  it('should fall back to defaults when stored preset entry omits overrides', () => {
    if (!service.canUseLocalOverrides) return;
    localStorage.setItem(
      'fabui_feature_visibility_preset_definitions',
      JSON.stringify([{ id: 'may26-shareout', label: 'Broken Preset' }])
    );
    service = createService();
    const may26 = service.getPresets().find((preset) => preset.id === 'may26-shareout');
    expect(may26?.label).toBe('May26 Shareout');
  });

  it('should ignore invalid preset ids for save/reset operations', () => {
    if (!service.canUseLocalOverrides) return;
    service.applyPreset('internal-all');
    const before = service.isVisible('projectCreate')();
    (service as any).saveCurrentStateToPreset('not-a-preset');
    (service as any).resetPresetToDefault('not-a-preset');
    expect(service.isVisible('projectCreate')()).toBe(before);
  });

  it('should preserve default preset values for invalid stored override value types', () => {
    if (!service.canUseLocalOverrides) return;
    localStorage.setItem(
      'fabui_feature_visibility_preset_definitions',
      JSON.stringify([
        {
          id: 'may26-shareout',
          overrides: { uiComponentsDemo: 'yes' },
        },
      ])
    );
    service = createService();
    service.applyPreset('may26-shareout');
    expect(service.isVisible('uiComponentsDemo')()).toBe(false);
  });

  it('should clear active preset when resetting to environment defaults', () => {
    if (!service.canUseLocalOverrides) return;

    service.applyPreset('may26-shareout');
    expect(service.activePreset()?.id).toBe('may26-shareout');

    service.resetToEnvironmentDefaults();
    expect(service.activePreset()?.id).toBe('developer-default');
    expect(localStorage.getItem('fabui_feature_visibility_active_preset')).toBe('developer-default');
  });

  it('should not mark customized at default active preset', () => {
    if (!service.canUseLocalOverrides) return;
    expect(service.activePreset()?.id).toBe('developer-default');
    expect(service.isActivePresetCustomized()).toBe(false);
  });

  it('should ignore unknown active preset value from localStorage', () => {
    localStorage.setItem('fabui_feature_visibility_active_preset', 'unknown');
    service = createService();
    if (!service.canUseLocalOverrides) return;
    expect(service.activePreset()?.id).toBe('developer-default');
  });

  it('should no-op when applying an unknown preset id', () => {
    if (!service.canUseLocalOverrides) return;
    service.applyPreset('internal-all');
    expect(service.activePreset()?.id).toBe('internal-all');

    (service as any).applyPreset('unknown');
    expect(service.activePreset()?.id).toBe('internal-all');
  });

  it('should cover preset helper methods directly', () => {
    if (!service.canUseLocalOverrides) return;

    expect((service as any).getPresetById('internal-all')).toBeTruthy();
    expect((service as any).getPresetById('missing')).toBeNull();

    (service as any).activePresetId.set('internal-all');
    expect(() => (service as any).persistActivePresetId()).not.toThrow();
    expect((service as any).loadActivePresetId()).toBe('internal-all');
  });

  it('should persist preview mode and overrides', () => {
    if (!service.canUseLocalOverrides) return;

    service.enableExternalPreview(true);
    service.setOverride('focus', false);

    expect(localStorage.getItem('fabui_feature_visibility_preview_external_mode')).toBe('true');
    expect(localStorage.getItem('fabui_feature_visibility_overrides')).toContain('"focus":false');
  });

  it('should hydrate preview mode and overrides from localStorage', () => {
    localStorage.setItem('fabui_feature_visibility_preview_external_mode', 'true');
    localStorage.setItem('fabui_feature_visibility_overrides', JSON.stringify({ focus: false }));
    service = createService();

    if (!service.canUseLocalOverrides) return;
    expect(service.isPreviewExternalMode()).toBe(true);
    expect(service.isVisible('focus')()).toBe(false);
  });

  it('should sanitize invalid overrides loaded from localStorage', () => {
    localStorage.setItem(
      'fabui_feature_visibility_overrides',
      JSON.stringify({ invalidFlag: false, focus: 'nope', shopFloor: true })
    );

    service = createService();
    if (!service.canUseLocalOverrides) return;
    expect(service.isVisible('shopFloor')()).toBe(true);
    // No valid override for focus, so internal default remains visible.
    expect(service.isVisible('focus')()).toBe(true);
  });

  it('should handle malformed localStorage override payload', () => {
    localStorage.setItem('fabui_feature_visibility_overrides', '{bad-json');
    service = createService();
    if (!service.canUseLocalOverrides) return;
    expect(service.hasAnyOverrides()).toBe(false);
  });

  it('should clear specific override and keep remaining ones', () => {
    if (!service.canUseLocalOverrides) return;
    service.setOverride('focus', false);
    service.setOverride('shopFloor', false);

    service.clearOverride('focus');
    expect(service.isVisible('focus')()).toBe(true);
    expect(service.isVisible('shopFloor')()).toBe(false);
  });

  it('should use external preset defaults while preview mode is enabled', () => {
    if (!service.canUseLocalOverrides) return;
    service.resetToEnvironmentDefaults();
    service.enableExternalPreview(true);
    // viewer3d is in the may26-shareout visible set
    expect(service.isVisible('viewer3d')()).toBe(true);
    // uiComponentsDemo is NOT in the may26-shareout visible set
    expect(service.isVisible('uiComponentsDemo')()).toBe(false);
    expect(service.isVisible('settingsAiConfig')()).toBe(false);
  });

  it('should export EXTERNAL_PRESET_ID pointing to a valid preset', () => {
    expect(EXTERNAL_PRESET_ID).toBe('may26-shareout');
    const presets = service.getPresets();
    expect(presets.some((p) => p.id === EXTERNAL_PRESET_ID)).toBe(true);
  });

  it('should generate preset summary markdown', () => {
    const summary = generatePresetSummary('may26-shareout');
    expect(summary).toContain('May26 Shareout');
    expect(summary).toContain('Visible features');
    expect(summary).toContain('Hidden features');
    expect(summary).toContain('Viewer 3D');
  });

  it('should return error message for unknown preset summary', () => {
    const summary = generatePresetSummary('not-a-preset' as any);
    expect(summary).toContain('Unknown preset');
  });

  it('should expose flag view models with override state', () => {
    if (!service.canUseLocalOverrides) return;
    service.setOverride('viewer3d', true);
    const viewerFlag = service.flags().find((f) => f.key === 'viewer3d');
    expect(viewerFlag).toBeDefined();
    expect(viewerFlag?.overridden).toBe(true);
    expect(viewerFlag?.visible).toBe(true);
  });

  it('should ignore toggle operations when local overrides are disabled', () => {
    const localStorageSpy = jest.spyOn(Storage.prototype, 'setItem');
    localStorageSpy.mockClear();
    (service as any).canUseLocalOverrides = false;

    service.enableExternalPreview(true);
    service.setOverride('focus', false);
    service.clearOverride('focus');
    service.resetToEnvironmentDefaults();

    expect(localStorageSpy).not.toHaveBeenCalled();
  });

  it('should return empty overrides for non-object payloads', () => {
    localStorage.setItem('fabui_feature_visibility_overrides', '123');
    service = createService();
    if (!service.canUseLocalOverrides) return;
    expect(service.hasAnyOverrides()).toBe(false);
  });

  it('should fall back to true when resolving an unknown key internally', () => {
    expect((service as any).resolveFlag('unknown')).toBe(true);
  });

  it('should cover private storage helpers in disabled mode', () => {
    (service as any).canUseLocalOverrides = false;
    expect((service as any).loadPreviewMode()).toBe(false);
    expect((service as any).loadOverrides()).toEqual({});
    expect(() => (service as any).persistPreviewMode()).not.toThrow();
    expect(() => (service as any).persistOverrides()).not.toThrow();
  });

  it('should handle null JSON payload branch in loadOverrides', () => {
    localStorage.setItem('fabui_feature_visibility_overrides', 'null');
    service = createService();
    if (!service.canUseLocalOverrides) return;
    expect(service.flags().some((f) => f.overridden)).toBe(false);
  });
});

describe('environment-mode.helper', () => {
  it('should resolve visibility environment mode', () => {
    expect(resolveEnvironmentMode('dev')).toBe('internal');
    expect(resolveEnvironmentMode('prod-local')).toBe('internal');
    expect(resolveEnvironmentMode('stg')).toBe('external');
    expect(resolveEnvironmentMode('prod')).toBe('external');
  });

  it('should resolve platform environment type', () => {
    expect(resolvePlatformEnvironmentType('dev')).toBe('dev');
    expect(resolvePlatformEnvironmentType('stg')).toBe('stg');
    expect(resolvePlatformEnvironmentType('prod')).toBe('prod');
    expect(resolvePlatformEnvironmentType('prod-local')).toBe('prod');
  });

  it('should throw for unsupported values', () => {
    expect(() => resolveEnvironmentMode('invalid')).toThrow();
    expect(() => resolvePlatformEnvironmentType('invalid')).toThrow();
  });
});
