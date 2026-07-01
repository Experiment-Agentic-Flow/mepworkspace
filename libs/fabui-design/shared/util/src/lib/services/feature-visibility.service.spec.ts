import { TestBed } from '@angular/core/testing';
import {
  FeatureVisibilityService,
  FLAG_DEFS,
  FeatureFlagKey,
  EXTERNAL_PRESET_ID,
  FEATURE_VISIBILITY_URL_PARAMS,
  FEATURE_VISIBILITY_ENV_TYPE,
  EXTERNAL_SHARE_BASE_URLS,
  decodeFeatureVisibilityPreferences,
  decodeFeatureVisibilityState,
  encodeFeatureVisibilityPreferences,
  encodeFeatureVisibilityState,
  generatePresetSummary,
  getParentFlag,
  hasFeatureVisibilityUrlParams,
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
    'projectDetails',
    'projectDetailsDashboard',
    'projectDetailsCorsaViews',
    'projectDetailsFilesTab',
    'projectDetailsWorkPackages',
    'projectDetailsBomTab',
    'projectDetailsActivityTab',
    'projectDetailsInfoPanel',
    'projectDetailsDashboardStatusBanner',
    'projectDetailsDashboardStats',
    'projectDetailsDashboardWorkPackages',
    'projectDetailsDashboard3dModels',
    'projectDetailsEdit',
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

  const createExternalService = (): FeatureVisibilityService => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: FEATURE_VISIBILITY_ENV_TYPE, useValue: 'prod' }],
    });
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
    expect(presetIds).toEqual(['internal-all', 'may26-shareout', 'developer-default', 'may26-shareout-copy']);
    expect(service.presets().map((preset) => preset.id)).toEqual(['internal-all', 'may26-shareout', 'developer-default', 'may26-shareout-copy']);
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
    expect(service.getPresets().map((p) => p.id)).toEqual(['internal-all', 'may26-shareout', 'developer-default', 'may26-shareout-copy']);

    localStorage.setItem('fabui_feature_visibility_preset_definitions', JSON.stringify({ nope: true }));
    service = createService();
    expect(service.getPresets().map((p) => p.id)).toEqual(['internal-all', 'may26-shareout', 'developer-default', 'may26-shareout-copy']);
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

  it('should ignore createPreset with empty id', () => {
    service = createService();
    if (!service.canUseLocalOverrides) return;
    const before = service.presets().length;
    const allFlags = {} as Record<string, boolean>;
    for (const def of FLAG_DEFS) allFlags[def.key] = false;
    service.createPreset('  ', 'Empty', 'test', allFlags as any);
    expect(service.presets().length).toBe(before);
  });

  it('should ignore createPreset with duplicate id', () => {
    service = createService();
    if (!service.canUseLocalOverrides) return;
    const before = service.presets().length;
    const allFlags = {} as Record<string, boolean>;
    for (const def of FLAG_DEFS) allFlags[def.key] = false;
    service.createPreset('internal-all', 'Dup', 'test', allFlags as any);
    expect(service.presets().length).toBe(before);
  });

  it('should delete a custom preset and reassign active if needed', () => {
    service = createService();
    if (!service.canUseLocalOverrides) return;
    const allFlags = {} as Record<string, boolean>;
    for (const def of FLAG_DEFS) allFlags[def.key] = false;
    service.createPreset('deletable', 'Deletable', 'test', allFlags as any);
    service.applyPreset('deletable');
    expect(service.presets().some((p) => p.id === 'deletable')).toBe(true);
    service.deletePreset('deletable');
    expect(service.presets().some((p) => p.id === 'deletable')).toBe(false);
  });

  it('should not delete core presets', () => {
    service = createService();
    if (!service.canUseLocalOverrides) return;
    service.deletePreset('internal-all');
    expect(service.presets().some((p) => p.id === 'internal-all')).toBe(true);
  });

  it('should ignore delete for non-existent preset', () => {
    service = createService();
    if (!service.canUseLocalOverrides) return;
    expect(() => service.deletePreset('nope')).not.toThrow();
  });

  it('should set deployment target', () => {
    service = createService();
    service.setDeploymentTarget('dev', 'internal-all');
    expect(service.deploymentTargets().dev).toBe('internal-all');
  });

  it('should ignore setDeploymentTarget for unknown preset', () => {
    service = createService();
    const before = service.deploymentTargets();
    service.setDeploymentTarget('dev', 'nonexistent');
    expect(service.deploymentTargets()).toEqual(before);
  });

  it('should cover updatePresetOverrides for active preset', () => {
    service = createService();
    if (!service.canUseLocalOverrides) return;
    service.applyPreset('developer-default');
    service.updatePresetOverrides('developer-default', { viewer3d: true });
    expect(service.isVisible('viewer3d')()).toBe(true);
  });

  it('should no-op updatePresetOverrides for unknown preset', () => {
    service = createService();
    if (!service.canUseLocalOverrides) return;
    expect(() => service.updatePresetOverrides('nope', {})).not.toThrow();
  });

  it('should no-op updatePresetOverrides when overrides disabled', () => {
    service = createService();
    (service as any).canUseLocalOverrides = false;
    expect(() => service.updatePresetOverrides('developer-default', {})).not.toThrow();
  });

  it('should no-op resetPresetToDefault for non-core preset', () => {
    service = createService();
    if (!service.canUseLocalOverrides) return;
    expect(() => service.resetPresetToDefault('custom-unknown')).not.toThrow();
  });

  it('should no-op saveCurrentStateToPreset for unknown preset', () => {
    service = createService();
    if (!service.canUseLocalOverrides) return;
    expect(() => service.saveCurrentStateToPreset('unknown')).not.toThrow();
  });

  it('should no-op saveCurrentStateToPreset when overrides disabled', () => {
    service = createService();
    (service as any).canUseLocalOverrides = false;
    expect(() => service.saveCurrentStateToPreset('developer-default')).not.toThrow();
  });

  it('should reassign deployment targets when deleting a preset assigned to a target', () => {
    service = createService();
    if (!service.canUseLocalOverrides) return;
    const allFlags = {} as Record<string, boolean>;
    for (const def of FLAG_DEFS) allFlags[def.key] = false;
    service.createPreset('target-test', 'Target Test', 'test', allFlags as any);
    service.setDeploymentTarget('dev', 'target-test');
    service.deletePreset('target-test');
    expect(service.deploymentTargets().dev).toBe('developer-default');
  });

  it('should delete when local overrides disabled is a no-op', () => {
    service = createService();
    (service as any).canUseLocalOverrides = false;
    expect(() => service.deletePreset('anything')).not.toThrow();
  });

  describe('deployment preferences', () => {
    it('should expose activePreferences from active preset', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;
      service.applyPreset('internal-all');
      const prefs = service.activePreferences();
      expect(prefs.projectDataSource).toBe('mock');
      expect(prefs.extraMockProjects).toBe(true);
      expect(prefs.viewerMode).toBe('tarball');
    });

    it('should return specific preference via getActivePreference', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;
      service.applyPreset('may26-shareout');
      expect(service.getActivePreference('projectDataSource')).toBe('mock');
      expect(service.getActivePreference('extraMockProjects')).toBe(false);
      expect(service.getActivePreference('viewerMode')).toBe('tarball');
    });

    it('should persist preferences to localStorage when applying a preset', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;
      service.applyPreset('internal-all');
      expect(localStorage.getItem('fabui-sandbox-mock-data-mode')).toBe('true');
      expect(localStorage.getItem('fabui-extra-mock-projects')).toBe('true');
      expect(localStorage.getItem('fabui-viewer-mode')).toBe('tarball');
    });

    it('should update preset preferences independently', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;
      service.applyPreset('developer-default');
      service.updatePresetPreferences('developer-default', { projectDataSource: 'live' });
      const preset = service.presets().find((p) => p.id === 'developer-default');
      expect(preset?.preferences?.projectDataSource).toBe('live');
      expect(preset?.preferences?.extraMockProjects).toBe(false);
    });

    it('should return empty preferences when preset has none', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;
      const allFlags = {} as Record<string, boolean>;
      for (const def of FLAG_DEFS) allFlags[def.key] = false;
      service.createPreset('no-prefs', 'No Prefs', 'test', allFlags as any);
      service.applyPreset('no-prefs');
      expect(service.activePreferences()).toEqual({});
    });

    it('should capture current preferences when saving state to preset', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;
      localStorage.setItem('fabui-sandbox-mock-data-mode', 'false');
      localStorage.setItem('fabui-extra-mock-projects', 'true');
      localStorage.setItem('fabui-viewer-mode', 'iframe');
      service.saveCurrentStateToPreset('developer-default');
      const preset = service.presets().find((p) => p.id === 'developer-default');
      expect(preset?.preferences?.projectDataSource).toBe('live');
      expect(preset?.preferences?.extraMockProjects).toBe(true);
      expect(preset?.preferences?.viewerMode).toBe('iframe');
    });

    it('should preserve preferences when loading preset definitions from localStorage', () => {
      const storedPresets = [
        {
          id: 'developer-default',
          overrides: {},
          preferences: { projectDataSource: 'live', viewerMode: 'iframe' },
        },
      ];
      localStorage.setItem('fabui_feature_visibility_preset_definitions', JSON.stringify(storedPresets));
      service = createService();
      if (!service.canUseLocalOverrides) return;
      const preset = service.presets().find((p) => p.id === 'developer-default');
      expect(preset?.preferences?.projectDataSource).toBe('live');
      expect(preset?.preferences?.viewerMode).toBe('iframe');
    });

    it('should ignore invalid preference values from localStorage', () => {
      const storedPresets = [
        {
          id: 'developer-default',
          overrides: {},
          preferences: { projectDataSource: 'invalid', extraMockProjects: 'notbool', viewerMode: 99 },
        },
      ];
      localStorage.setItem('fabui_feature_visibility_preset_definitions', JSON.stringify(storedPresets));
      service = createService();
      if (!service.canUseLocalOverrides) return;
      const preset = service.presets().find((p) => p.id === 'developer-default');
      expect(preset?.preferences?.projectDataSource).toBe('mock');
      expect(preset?.preferences?.extraMockProjects).toBe(false);
      expect(preset?.preferences?.viewerMode).toBe('tarball');
    });

    it('should handle missing preferences in stored presets gracefully', () => {
      const storedPresets = [
        {
          id: 'developer-default',
          overrides: {},
        },
      ];
      localStorage.setItem('fabui_feature_visibility_preset_definitions', JSON.stringify(storedPresets));
      service = createService();
      if (!service.canUseLocalOverrides) return;
      const preset = service.presets().find((p) => p.id === 'developer-default');
      expect(preset?.preferences).toBeDefined();
      expect(preset?.preferences?.projectDataSource).toBe('mock');
    });

    it('should persist preferences from custom presets loaded from localStorage', () => {
      const storedPresets = [
        { id: 'internal-all', overrides: {} },
        { id: 'may26-shareout', overrides: {} },
        { id: 'developer-default', overrides: {} },
        {
          id: 'custom-test',
          label: 'Custom Test',
          overrides: FLAG_DEFS.reduce((acc: Record<string, boolean>, d) => { acc[d.key] = true; return acc; }, {}),
          preferences: { projectDataSource: 'live', viewerMode: 'iframe', extraMockProjects: true },
        },
      ];
      localStorage.setItem('fabui_feature_visibility_preset_definitions', JSON.stringify(storedPresets));
      service = createService();
      if (!service.canUseLocalOverrides) return;
      const preset = service.presets().find((p) => p.id === 'custom-test');
      expect(preset?.preferences?.projectDataSource).toBe('live');
      expect(preset?.preferences?.viewerMode).toBe('iframe');
      expect(preset?.preferences?.extraMockProjects).toBe(true);
    });

    it('should not persist preferences when preset has none', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;
      localStorage.clear();
      (service as any).persistPreferences(undefined);
      expect(localStorage.getItem('fabui-sandbox-mock-data-mode')).toBeNull();
      expect(localStorage.getItem('fabui-extra-mock-projects')).toBeNull();
      expect(localStorage.getItem('fabui-viewer-mode')).toBeNull();
    });

    it('should read current preferences from storage for save-to-preset', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;
      localStorage.setItem('fabui-sandbox-mock-data-mode', 'true');
      localStorage.setItem('fabui-extra-mock-projects', 'false');
      localStorage.setItem('fabui-viewer-mode', 'tarball');
      const prefs = (service as any).readCurrentPreferencesFromStorage();
      expect(prefs.projectDataSource).toBe('mock');
      expect(prefs.extraMockProjects).toBe(false);
      expect(prefs.viewerMode).toBe('tarball');
    });

    it('should not crash updatePresetPreferences when local overrides disabled', () => {
      service = createService();
      (service as any).canUseLocalOverrides = false;
      expect(() => service.updatePresetPreferences('developer-default', { projectDataSource: 'live' })).not.toThrow();
    });

    it('should not crash updatePresetPreferences for unknown preset', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;
      expect(() => service.updatePresetPreferences('nonexistent', { projectDataSource: 'live' })).not.toThrow();
    });

    it('should update preset label and description via updatePresetMetadata', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;
      service.updatePresetMetadata('developer-default', 'Renamed Dev Default', 'Updated description');
      const preset = service.presets().find((p) => p.id === 'developer-default');
      expect(preset?.label).toBe('Renamed Dev Default');
      expect(preset?.description).toBe('Updated description');
    });

    it('should fall back to preset id when updatePresetMetadata label is blank', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;
      service.updatePresetMetadata('developer-default', '   ', 'desc');
      const preset = service.presets().find((p) => p.id === 'developer-default');
      expect(preset?.label).toBe('developer-default');
    });

    it('should no-op updatePresetMetadata when overrides disabled', () => {
      service = createService();
      (service as any).canUseLocalOverrides = false;
      expect(() => service.updatePresetMetadata('developer-default', 'X', 'Y')).not.toThrow();
    });

    it('should no-op updatePresetMetadata for unknown preset', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;
      expect(() => service.updatePresetMetadata('nonexistent', 'X', 'Y')).not.toThrow();
    });

    it('should persist only defined preference fields', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;
      localStorage.clear();
      (service as any).persistPreferences({ projectDataSource: 'live' });
      expect(localStorage.getItem('fabui-sandbox-mock-data-mode')).toBe('false');
      expect(localStorage.getItem('fabui-extra-mock-projects')).toBeNull();
      expect(localStorage.getItem('fabui-viewer-mode')).toBeNull();
    });

    it('should persist iframe viewer mode correctly', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;
      localStorage.clear();
      (service as any).persistPreferences({ viewerMode: 'iframe' });
      expect(localStorage.getItem('fabui-viewer-mode')).toBe('iframe');
    });

    it('should create preset with preferences', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;
      const allFlags = {} as Record<string, boolean>;
      for (const def of FLAG_DEFS) allFlags[def.key] = false;
      service.createPreset('with-prefs', 'With Prefs', 'test',
        allFlags as any,
        { projectDataSource: 'live', extraMockProjects: true }
      );
      const preset = service.presets().find((p) => p.id === 'with-prefs');
      expect(preset?.preferences?.projectDataSource).toBe('live');
      expect(preset?.preferences?.extraMockProjects).toBe(true);
    });

    it('should persist updated preferences for active preset', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;
      service.applyPreset('developer-default');
      localStorage.clear();
      service.updatePresetPreferences('developer-default', { viewerMode: 'iframe', extraMockProjects: true });
      expect(localStorage.getItem('fabui-viewer-mode')).toBe('iframe');
      expect(localStorage.getItem('fabui-extra-mock-projects')).toBe('true');
    });

    it('should not persist preferences for non-active preset update', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;
      service.applyPreset('developer-default');
      localStorage.clear();
      service.updatePresetPreferences('internal-all', { viewerMode: 'iframe' });
      expect(localStorage.getItem('fabui-viewer-mode')).toBeNull();
    });
  });

  describe('shareable URL encoding', () => {
    it('should round-trip enabled flag keys through state encoding', () => {
      const enabledKeys: FeatureFlagKey[] = ['homePage', 'homeStats', 'projectsPage'];
      const encoded = encodeFeatureVisibilityState(enabledKeys);
      const decoded = decodeFeatureVisibilityState(encoded);

      expect(decoded).not.toBeNull();
      for (const key of enabledKeys) {
        expect(decoded?.[key]).toBe(true);
      }
      expect(decoded?.viewer3d).toBe(false);
    });

    it('should round-trip deployment preferences through encoding', () => {
      const preferences = { projectDataSource: 'live' as const, extraMockProjects: true, viewerMode: 'iframe' as const };
      const encoded = encodeFeatureVisibilityPreferences(preferences);
      expect(encoded).toBeTruthy();
      expect(decodeFeatureVisibilityPreferences(encoded!)).toEqual(preferences);
    });

    it('should detect feature visibility URL params', () => {
      expect(hasFeatureVisibilityUrlParams('?fv-preset=may26-shareout')).toBe(true);
      expect(hasFeatureVisibilityUrlParams('?fv-state=abc')).toBe(true);
      expect(hasFeatureVisibilityUrlParams('?fv-prefs=abc')).toBe(true);
      expect(hasFeatureVisibilityUrlParams('?returnUrl=%2Fhome')).toBe(false);
    });

    it('should generate preset share URLs with preferences', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;

      const url = service.generateShareableUrl('preset', 'may26-shareout', { baseUrl: 'http://localhost/home' });
      const parsed = new URL(url);

      expect(parsed.searchParams.get(FEATURE_VISIBILITY_URL_PARAMS.preset)).toBe('may26-shareout');
      expect(parsed.searchParams.get(FEATURE_VISIBILITY_URL_PARAMS.prefs)).toBeTruthy();
    });

    it('should generate state share URLs from resolved visibility', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;

      service.setOverride('viewer3d', false);
      const url = service.generateShareableUrl('state', { baseUrl: 'http://localhost/settings' });
      const parsed = new URL(url);
      const stateParam = parsed.searchParams.get(FEATURE_VISIBILITY_URL_PARAMS.state);

      expect(stateParam).toBeTruthy();
      const decoded = decodeFeatureVisibilityState(stateParam!);
      expect(decoded?.viewer3d).toBe(false);
    });

    it('should apply preset params from URL and strip fv params', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;

      const replaceState = jest.spyOn(window.history, 'replaceState').mockImplementation(() => undefined);
      window.history.pushState({}, '', '/home?fv-preset=may26-shareout&returnUrl=%2Fprojects');

      const applied = service.applyFromUrlParams(window.location.search);

      expect(applied).toBe(true);
      expect(service.activePreset()?.id).toBe('may26-shareout');
      expect(replaceState).toHaveBeenCalledWith({}, '', '/home?returnUrl=%2Fprojects');
      replaceState.mockRestore();
    });

    it('should apply state params from URL when preset is absent', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;

      const overrides = FLAG_DEFS.reduce<Record<FeatureFlagKey, boolean>>((acc, def) => {
        acc[def.key] = def.key === 'homePage' || def.key === 'projectsPage';
        return acc;
      }, {} as Record<FeatureFlagKey, boolean>);
      const encoded = encodeFeatureVisibilityState(
        FLAG_DEFS.filter((def) => overrides[def.key]).map((def) => def.key)
      );

      jest.spyOn(window.history, 'replaceState').mockImplementation(() => undefined);
      window.history.pushState({}, '', `/home?${FEATURE_VISIBILITY_URL_PARAMS.state}=${encoded}`);

      service.applyFromUrlParams(window.location.search);

      expect(service.isVisible('homePage')()).toBe(true);
      expect(service.isVisible('projectsPage')()).toBe(true);
      expect(service.isVisible('viewer3d')()).toBe(false);
    });

    it('should prefer preset params over state params', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;

      const encodedState = encodeFeatureVisibilityState(['viewer3d']);
      jest.spyOn(window.history, 'replaceState').mockImplementation(() => undefined);
      window.history.pushState(
        {},
        '',
        `/home?${FEATURE_VISIBILITY_URL_PARAMS.preset}=may26-shareout&${FEATURE_VISIBILITY_URL_PARAMS.state}=${encodedState}`
      );

      service.applyFromUrlParams(window.location.search);

      expect(service.activePreset()?.id).toBe('may26-shareout');
      expect(service.isVisible('viewer3d')()).toBe(
        service.presets().find((preset) => preset.id === 'may26-shareout')?.overrides.viewer3d
      );
    });
  });

  describe('external preset sharing', () => {
    it('should generate self-contained state URLs for external targets via generateShareableUrlForEnv', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;

      const prodUrl = service.generateShareableUrlForEnv('may26-shareout', 'prod');
      expect(prodUrl).toContain(EXTERNAL_SHARE_BASE_URLS.prod);
      expect(prodUrl).toContain(`${FEATURE_VISIBILITY_URL_PARAMS.state}=`);
      expect(prodUrl).not.toContain(`${FEATURE_VISIBILITY_URL_PARAMS.preset}=`);

      const stgUrl = service.generateShareableUrlForEnv('may26-shareout', 'stg');
      expect(stgUrl).toContain(EXTERNAL_SHARE_BASE_URLS.stg);
      expect(stgUrl).toContain(`${FEATURE_VISIBILITY_URL_PARAMS.state}=`);

      const devUrl = service.generateShareableUrlForEnv('may26-shareout', 'dev');
      expect(devUrl).toContain(EXTERNAL_SHARE_BASE_URLS.dev);
      expect(devUrl).toContain(`${FEATURE_VISIBILITY_URL_PARAMS.state}=`);
    });

    it('should encode preset flag overrides into external share URLs', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;

      const url = service.generateShareableUrlForEnv('may26-shareout', 'prod');
      const parsed = new URL(url);
      const stateParam = parsed.searchParams.get(FEATURE_VISIBILITY_URL_PARAMS.state);
      expect(stateParam).toBeTruthy();

      const decoded = decodeFeatureVisibilityState(stateParam!);
      const may26Preset = service.presets().find((preset) => preset.id === 'may26-shareout');
      expect(decoded?.viewer3d).toBe(may26Preset?.overrides.viewer3d);
      expect(decoded?.homePage).toBe(may26Preset?.overrides.homePage);
    });

    it('should generate local preset URL via generateShareableUrlForEnv', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;

      const url = service.generateShareableUrlForEnv('may26-shareout', 'local');
      expect(url).toContain(window.location.origin);
      expect(url).toContain('fv-preset=may26-shareout');
    });

    it('should not use external base URL when baseUrl is explicitly provided', () => {
      service = createService();
      if (!service.canUseLocalOverrides) return;

      const url = service.generateShareableUrl('preset', 'may26-shareout', { baseUrl: 'http://localhost/home' });
      expect(url).toContain('http://localhost/home');
      expect(url).not.toContain(EXTERNAL_SHARE_BASE_URLS.prod);
    });

    it('should clear external preset override', () => {
      service = createService();
      window.localStorage.setItem('fabui_feature_visibility_external_preset_override', 'may26-shareout');
      window.localStorage.setItem('fabui_feature_visibility_overrides', JSON.stringify({ homePage: true }));

      service.clearExternalPresetOverride();

      expect(window.localStorage.getItem('fabui_feature_visibility_external_preset_override')).toBeNull();
      expect(window.localStorage.getItem('fabui_feature_visibility_overrides')).toBeNull();
    });

    it('should apply fv-state from URL on external environments', () => {
      service = createExternalService();
      expect(service.canUseLocalOverrides).toBe(false);
      expect(service.baseMode).toBe('external');

      const overrides = FLAG_DEFS.reduce<Record<FeatureFlagKey, boolean>>((acc, def) => {
        acc[def.key] = def.key === 'homePage' || def.key === 'projectsPage';
        return acc;
      }, {} as Record<FeatureFlagKey, boolean>);
      const encoded = encodeFeatureVisibilityState(
        FLAG_DEFS.filter((def) => overrides[def.key]).map((def) => def.key)
      );

      jest.spyOn(window.history, 'replaceState').mockImplementation(() => undefined);
      window.history.pushState({}, '', `/home?${FEATURE_VISIBILITY_URL_PARAMS.state}=${encoded}`);

      service.applyFromUrlParams(window.location.search);

      expect(service.isVisible('homePage')()).toBe(true);
      expect(service.isVisible('projectsPage')()).toBe(true);
      expect(service.isVisible('viewer3d')()).toBe(false);
      expect(window.localStorage.getItem('fabui_feature_visibility_overrides')).toBeTruthy();
      expect(window.localStorage.getItem('fabui_feature_visibility_external_preset_override')).toBeNull();
    });

    it('should persist external fv-state overrides across reload', () => {
      const overrides = FLAG_DEFS.reduce<Record<FeatureFlagKey, boolean>>((acc, def) => {
        acc[def.key] = def.key === 'homePage';
        return acc;
      }, {} as Record<FeatureFlagKey, boolean>);
      window.localStorage.setItem('fabui_feature_visibility_overrides', JSON.stringify(overrides));

      service = createExternalService();

      expect(service.isVisible('homePage')()).toBe(true);
      expect(service.isVisible('viewer3d')()).toBe(false);
    });

    it('should apply fv-prefs from URL on external environments', () => {
      service = createExternalService();
      const encodedPrefs = encodeFeatureVisibilityPreferences({
        projectDataSource: 'live',
        extraMockProjects: true,
        viewerMode: 'iframe',
      });
      expect(encodedPrefs).toBeTruthy();

      jest.spyOn(window.history, 'replaceState').mockImplementation(() => undefined);
      window.history.pushState({}, '', `/home?${FEATURE_VISIBILITY_URL_PARAMS.prefs}=${encodedPrefs}`);

      service.applyFromUrlParams(window.location.search);

      expect(window.localStorage.getItem('fabui-sandbox-mock-data-mode')).toBe('false');
      expect(window.localStorage.getItem('fabui-extra-mock-projects')).toBe('true');
      expect(window.localStorage.getItem('fabui-viewer-mode')).toBe('iframe');
    });
  });
});

describe('environment-mode.helper', () => {
  it('should resolve visibility environment mode', () => {
    expect(resolveEnvironmentMode('local')).toBe('internal');
    expect(resolveEnvironmentMode('prod-local')).toBe('internal');
    expect(resolveEnvironmentMode('dev')).toBe('dev-deployed');
    expect(resolveEnvironmentMode('stg')).toBe('external');
    expect(resolveEnvironmentMode('prod')).toBe('external');
  });

  it('should resolve platform environment type', () => {
    expect(resolvePlatformEnvironmentType('local')).toBe('dev');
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
