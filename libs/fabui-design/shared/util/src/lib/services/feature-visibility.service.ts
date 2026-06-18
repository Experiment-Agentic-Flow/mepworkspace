import { Injectable, InjectionToken, Signal, computed, inject, signal } from '@angular/core';
import { EnvMode, resolveEnvironmentMode } from '../helpers/environment-mode.helper';

export type FeatureFlagKey =
  | 'viewer3d'
  | 'shopFloor'
  | 'shopFloorKanban'
  | 'shopFloorFocusView'
  | 'shopFloorFiltersPanel'
  | 'focus'
  | 'uiComponentsDemo'
  | 'featureVisibilityControls'
  | 'homePage'
  | 'homeStats'
  | 'homeActiveProjects'
  | 'homeActiveWorkPackages'
  | 'homeIssuesWidget'
  | 'homeIssuesContent'
  | 'navbarNotifications'
  | 'projectsPage'
  | 'projectCreate'
  | 'projectWizardIntegrations'
  | 'projectWizardTags'
  | 'projectWizardLocation'
  | 'projectWizardContacts'
  | 'projectWizardDecisionPage'
  | 'projectWizardConnectExisting'
  | 'projectCorsaViews'
  | 'projectFilesTab'
  | 'projectActivityTab'
  | 'projectInfoPanel'
  | 'projectDashboardStats'
  | 'projectDashboardWorkPackages'
  | 'projectDashboard3dModels'
  | 'projectEdit'
  | 'projectSettings'
  | 'projectSettingsGeneral'
  | 'projectSettingsLocation'
  | 'projectSettingsKeyContacts'
  | 'projectSettingsTags'
  | 'projectSettingsMoreDetails'
  | 'projectSettingsNotifications'
  | 'projectSettingsDangerZone'
  | 'projectSettingsIntegrations'
  | 'projectsFilterBar'
  | 'projectsCardView'
  | 'projectsTableView'
  | 'projectsToolbarPanel'
  | 'projectsSideFilters'
  | 'projectsSettings'
  | 'projectsCardEdit'
  | 'projectsCardPreview'
  | 'workPackagesPage'
  | 'workPackagesBoardView'
  | 'workPackagesReleaseToShop'
  | 'workPackagesToolbarPanel'
  | 'workPackagesCreate'
  | 'workPackagesFilterToolbar'
  | 'workPackagesTableView'
  | 'workPackagesFilterBar'
  | 'workPackagesSettingsToolbar'
  | 'workPackagesEdit'
  | 'workPackagesDelete'
  | 'settingsPage'
  | 'settingsShopSetup'
  | 'settingsUsersRoles'
  | 'settingsAiConfig'
  | 'settingsIntegrations'
  | 'settingsStandards'
  | 'settingsTags'
  | 'settingsTemplates'
  | 'settingsTagStorybook'
  | 'settingsDevPreferences'
  | 'settingsProjectDataSource'
  | 'settingsExtraMockProjects'
  | 'settingsViewerMode'
  | 'settingsShopFloorMode'
  | 'settingsProfile'
  | 'settingsPreferences'
  | 'settingsNotifications'
  | 'settingsSecurity'
  | 'settingsShopStructure'
  | 'settingsRoutingRules'
  | 'settingsTeamMembers'
  | 'settingsWorkflows'
  | 'settingsUsers'
  | 'settingsRolesPermissions'
  | 'settingsPermissionsMatrix'
  | 'settingsLicensing'
  | 'settingsCadBim'
  | 'settingsTrimbleConnect'
  | 'settingsProjectSight'
  | 'settingsAiFeatures'
  | 'settingsAiBehavior'
  | 'settingsAiTraining'
  | 'settingsAiApi'
  | 'settingsBackupRecovery'
  | 'viewerBomTab'
  | 'viewerFiltersTab'
  | 'viewerAppearanceTab'
  | 'viewerAssembliesPanel'
  | 'viewerWorkPackagesPanel'
  | 'viewerProjectDataPanel'
  | 'viewerModelIngestion';

export interface FeatureFlagDefinition {
  key: FeatureFlagKey;
  label: string;
  external: boolean;
}

export interface FeatureFlagViewModel extends FeatureFlagDefinition {
  visible: boolean;
  overridden: boolean;
  differsFromDeployed: boolean;
}

export const FEATURE_VISIBILITY_ENV_TYPE = new InjectionToken<string>('FEATURE_VISIBILITY_ENV_TYPE');

const PREVIEW_MODE_STORAGE_KEY = 'fabui_feature_visibility_preview_external_mode';
const FEATURE_OVERRIDES_STORAGE_KEY = 'fabui_feature_visibility_overrides';
const ACTIVE_PRESET_STORAGE_KEY = 'fabui_feature_visibility_active_preset';
const PRESET_DEFINITIONS_STORAGE_KEY = 'fabui_feature_visibility_preset_definitions';

const FLAG_DEPENDENCIES: Partial<Record<FeatureFlagKey, FeatureFlagKey>> = {
  homeStats: 'homePage',
  homeActiveProjects: 'homePage',
  homeActiveWorkPackages: 'homePage',
  homeIssuesWidget: 'homePage',
  homeIssuesContent: 'homePage',
  navbarNotifications: 'homePage',

  projectCreate: 'projectsPage',
  projectCorsaViews: 'projectsPage',
  projectFilesTab: 'projectsPage',
  projectActivityTab: 'projectsPage',
  projectInfoPanel: 'projectsPage',
  projectDashboardStats: 'projectsPage',
  projectDashboardWorkPackages: 'projectsPage',
  projectDashboard3dModels: 'projectsPage',
  projectEdit: 'projectsPage',
  projectsFilterBar: 'projectsPage',
  projectsCardView: 'projectsPage',
  projectsTableView: 'projectsPage',
  projectsToolbarPanel: 'projectsPage',
  projectsSideFilters: 'projectsToolbarPanel',
  projectsSettings: 'projectsToolbarPanel',
  projectsCardEdit: 'projectsPage',
  projectsCardPreview: 'projectsPage',
  projectSettings: 'projectsPage',

  settingsProfile: 'settingsPage',
  settingsPreferences: 'settingsPage',
  settingsNotifications: 'settingsPage',
  settingsSecurity: 'settingsPage',
  settingsShopSetup: 'settingsPage',
  settingsShopStructure: 'settingsPage',
  settingsRoutingRules: 'settingsPage',
  settingsTeamMembers: 'settingsPage',
  settingsWorkflows: 'settingsPage',
  settingsUsersRoles: 'settingsPage',
  settingsAiConfig: 'settingsPage',
  settingsIntegrations: 'settingsPage',
  settingsStandards: 'settingsPage',
  settingsTags: 'settingsStandards',
  settingsTemplates: 'settingsStandards',
  settingsTagStorybook: 'settingsTags',
  settingsDevPreferences: 'settingsPage',
  settingsProjectDataSource: 'settingsDevPreferences',
  settingsExtraMockProjects: 'settingsDevPreferences',
  settingsViewerMode: 'settingsDevPreferences',
  settingsShopFloorMode: 'settingsDevPreferences',
  settingsBackupRecovery: 'settingsPage',

  viewerBomTab: 'viewer3d',
  viewerFiltersTab: 'viewer3d',
  viewerAppearanceTab: 'viewer3d',
  viewerAssembliesPanel: 'viewer3d',
  viewerWorkPackagesPanel: 'viewer3d',
  viewerProjectDataPanel: 'viewer3d',
  viewerModelIngestion: 'viewer3d',

  shopFloorKanban: 'shopFloor',
  shopFloorFocusView: 'shopFloor',
  shopFloorFiltersPanel: 'shopFloor',

  projectSettingsGeneral: 'projectSettings',
  projectSettingsLocation: 'projectSettings',
  projectSettingsKeyContacts: 'projectSettings',
  projectSettingsTags: 'projectSettings',
  projectSettingsMoreDetails: 'projectSettings',
  projectSettingsNotifications: 'projectSettings',
  projectSettingsDangerZone: 'projectSettings',
  projectSettingsIntegrations: 'projectSettings',

  projectWizardDecisionPage: 'projectCreate',
  projectWizardIntegrations: 'projectCreate',
  projectWizardTags: 'projectCreate',
  projectWizardLocation: 'projectCreate',
  projectWizardContacts: 'projectCreate',
  projectWizardConnectExisting: 'projectWizardDecisionPage',

  settingsAiFeatures: 'settingsAiConfig',
  settingsAiBehavior: 'settingsAiConfig',
  settingsAiTraining: 'settingsAiConfig',
  settingsAiApi: 'settingsAiConfig',

  settingsUsers: 'settingsUsersRoles',
  settingsRolesPermissions: 'settingsUsersRoles',
  settingsPermissionsMatrix: 'settingsUsersRoles',
  settingsLicensing: 'settingsUsersRoles',

  settingsCadBim: 'settingsIntegrations',
  settingsTrimbleConnect: 'settingsIntegrations',
  settingsProjectSight: 'settingsIntegrations',

  workPackagesBoardView: 'workPackagesPage',
  workPackagesReleaseToShop: 'workPackagesPage',
  workPackagesToolbarPanel: 'workPackagesPage',
  workPackagesCreate: 'workPackagesToolbarPanel',
  workPackagesFilterToolbar: 'workPackagesToolbarPanel',
  workPackagesTableView: 'workPackagesPage',
  workPackagesFilterBar: 'workPackagesPage',
  workPackagesSettingsToolbar: 'workPackagesToolbarPanel',
  workPackagesEdit: 'workPackagesPage',
  workPackagesDelete: 'workPackagesPage',
};

export function getParentFlag(key: FeatureFlagKey): FeatureFlagKey | null {
  return FLAG_DEPENDENCIES[key] ?? null;
}

export const FLAG_DEFS: readonly FeatureFlagDefinition[] = [
  // owner: design team / remove when viewer stabilization ships
  { key: 'viewer3d', label: 'Viewer 3D', external: false },
  // owner: design team / remove when shop flow fully validated
  { key: 'shopFloor', label: 'Shop Floor', external: false },
  // owner: design team / shop floor board structure in active prototyping
  { key: 'shopFloorKanban', label: 'Shop Floor Kanban', external: false },
  // owner: design team / focus deep-link in validation
  { key: 'shopFloorFocusView', label: 'Shop Floor Focus View', external: false },
  // owner: design team / filter UX still evolving
  { key: 'shopFloorFiltersPanel', label: 'Shop Floor Filters Panel', external: false },
  // owner: design team / remove when focus workflow ships
  { key: 'focus', label: 'Focus', external: false },
  // owner: design team / remove when dev component showcase is no longer internal-only
  { key: 'uiComponentsDemo', label: 'UI Components Demo', external: false },
  // owner: design team / keep hidden externally unless explicitly needed
  { key: 'featureVisibilityControls', label: 'Feature Visibility Controls', external: false },
  // owner: design team / top-level route + nav visibility for home page
  { key: 'homePage', label: 'Home Page', external: false },
  // owner: design team / dashboard stat cards in active iteration
  { key: 'homeStats', label: 'Home Stats', external: false },
  // owner: design team / home section still evolving
  { key: 'homeActiveProjects', label: 'Home Active Projects', external: false },
  // owner: design team / home section still evolving
  { key: 'homeActiveWorkPackages', label: 'Home Active Work Packages', external: false },
  // owner: design team / hide mock issues feed externally
  { key: 'homeIssuesWidget', label: 'Home Issues Widget', external: false },
  { key: 'homeIssuesContent', label: 'Home Issues Real Content (off = Coming Soon)', external: false },
  // owner: design team / placeholder-only panel
  { key: 'navbarNotifications', label: 'Navbar Notifications', external: false },
  // owner: design team / top-level route + nav visibility for projects
  { key: 'projectsPage', label: 'Projects Page', external: false },
  // owner: design team / keep create flows internal by default
  { key: 'projectCreate', label: 'Project Create', external: false },
  // owner: design team / optional wizard step for demo tailoring
  { key: 'projectWizardIntegrations', label: 'Project Wizard Integrations', external: false },
  // owner: design team / optional wizard step for demo tailoring
  { key: 'projectWizardTags', label: 'Project Wizard Tags', external: false },
  // owner: design team / optional wizard step for demo tailoring
  { key: 'projectWizardLocation', label: 'Project Wizard Location', external: false },
  // owner: design team / optional wizard step for demo tailoring
  { key: 'projectWizardContacts', label: 'Project Wizard Contacts', external: false },
  // owner: design team / toggle step-0 decision page vs auto-selecting "new"
  { key: 'projectWizardDecisionPage', label: 'Project Wizard Decision Page', external: false },
  // owner: design team / when off, "Connect to Existing" card shows disabled with "Coming soon" badge
  { key: 'projectWizardConnectExisting', label: 'Project Wizard Connect Existing', external: false },
  // owner: design team / project details prototype tabs
  { key: 'projectCorsaViews', label: 'Project Corsa Views', external: false },
  // owner: design team / project details prototype tabs
  { key: 'projectFilesTab', label: 'Project Files Tab', external: false },
  // owner: design team / coming-soon project details tab
  { key: 'projectActivityTab', label: 'Project Activity Tab', external: false },
  // owner: design team / right toolbar info panel in validation
  { key: 'projectInfoPanel', label: 'Project Info Panel', external: false },
  // owner: design team / dashboard composition control
  { key: 'projectDashboardStats', label: 'Project Dashboard Stats', external: false },
  // owner: design team / dashboard composition control
  { key: 'projectDashboardWorkPackages', label: 'Project Dashboard Work Packages', external: false },
  // owner: design team / dashboard composition control
  { key: 'projectDashboard3dModels', label: 'Project Dashboard 3D Models', external: false },
  // owner: design team / edit action kept internal by default
  { key: 'projectEdit', label: 'Project Edit', external: false },
  // owner: design team / route-level access to project settings page
  { key: 'projectSettings', label: 'Project Settings', external: false },
  // owner: design team / section-level project settings controls
  { key: 'projectSettingsGeneral', label: 'Project Settings General', external: false },
  // owner: design team / section-level project settings controls
  { key: 'projectSettingsLocation', label: 'Project Settings Location', external: false },
  // owner: design team / section-level project settings controls
  { key: 'projectSettingsKeyContacts', label: 'Project Settings Key Contacts', external: false },
  // owner: design team / section-level project settings controls
  { key: 'projectSettingsTags', label: 'Project Settings Tags', external: false },
  // owner: design team / section-level project settings controls
  { key: 'projectSettingsMoreDetails', label: 'Project Settings More Details', external: false },
  // owner: design team / section-level project settings controls
  { key: 'projectSettingsNotifications', label: 'Project Settings Notifications', external: false },
  // owner: design team / destructive controls reserved for internal users
  { key: 'projectSettingsDangerZone', label: 'Project Settings Danger Zone', external: false },
  // owner: design team / simulated integration workflow
  { key: 'projectSettingsIntegrations', label: 'Project Settings Integrations', external: false },
  // owner: design team / projects page composition controls
  { key: 'projectsFilterBar', label: 'Projects Filter Bar', external: false },
  // owner: design team / projects page composition controls
  { key: 'projectsCardView', label: 'Projects Card View', external: false },
  // owner: design team / projects page composition controls
  { key: 'projectsTableView', label: 'Projects Table View', external: false },
  // owner: design team / controls projects side toolbar and panel shell
  { key: 'projectsToolbarPanel', label: 'Projects Toolbar Panel', external: false },
  // owner: design team / projects page composition controls
  { key: 'projectsSideFilters', label: 'Projects Side Filters', external: false },
  // owner: design team / projects page composition controls
  { key: 'projectsSettings', label: 'Project Settings Panel', external: false },
  // owner: design team / mutation action hidden externally
  { key: 'projectsCardEdit', label: 'Projects Card Edit', external: false },
  // owner: design team / preview action hidden externally
  { key: 'projectsCardPreview', label: 'Projects Card Preview', external: false },
  // owner: design team / route-level and nav-level access to work packages page
  { key: 'workPackagesPage', label: 'Work Packages Page', external: false },
  // owner: design team / prioritize board remains internal while validating
  { key: 'workPackagesBoardView', label: 'Work Packages Priority View', external: false },
  // owner: design team / operational action for internal testing
  { key: 'workPackagesReleaseToShop', label: 'Work Packages Release To Shop', external: false },
  // owner: design team / controls work packages side toolbar and panel shell
  { key: 'workPackagesToolbarPanel', label: 'Work Packages Toolbar Panel', external: false },
  // owner: design team / prevent external mutation in demos
  { key: 'workPackagesCreate', label: 'Work Packages Create', external: false },
  // owner: design team / toolbar facets for power-user workflows
  { key: 'workPackagesFilterToolbar', label: 'Work Packages Filter Toolbar', external: false },
  // owner: design team / table presentation remains internal
  { key: 'workPackagesTableView', label: 'Work Packages Table View', external: false },
  // owner: design team / header filter row in active iteration
  { key: 'workPackagesFilterBar', label: 'Work Packages Filter Bar', external: false },
  // owner: design team / settings affordance remains internal
  { key: 'workPackagesSettingsToolbar', label: 'Work Packages Settings Toolbar', external: false },
  // owner: design team / mutation action hidden externally
  { key: 'workPackagesEdit', label: 'Work Packages Edit', external: false },
  // owner: design team / mutation action hidden externally
  { key: 'workPackagesDelete', label: 'Work Packages Delete', external: false },
  // owner: design team / top-level route + nav visibility for settings
  { key: 'settingsPage', label: 'Settings Page', external: false },
  // owner: design team / setup workflows are not external-ready
  { key: 'settingsShopSetup', label: 'Settings Shop Setup', external: false },
  // owner: design team / internal administration only
  { key: 'settingsUsersRoles', label: 'Settings Users Roles', external: false },
  // owner: design team / placeholder AI controls
  { key: 'settingsAiConfig', label: 'Settings AI Config', external: false },
  // owner: design team / placeholder integrations controls
  { key: 'settingsIntegrations', label: 'Settings Integrations', external: false },
  // owner: design team / standards navigation group visibility
  { key: 'settingsStandards', label: 'Settings Standards', external: false },
  // owner: design team / standards subsection controls
  { key: 'settingsTags', label: 'Settings Tags', external: false },
  // owner: design team / standards subsection controls
  { key: 'settingsTemplates', label: 'Settings Templates', external: false },
  // owner: design team / internal design reference
  { key: 'settingsTagStorybook', label: 'Settings Tag Storybook', external: false },
  // owner: design team / dev-only preference controls
  { key: 'settingsDevPreferences', label: 'Settings Dev Preferences', external: false },
  // owner: design team / controls project data source toggle in preferences
  { key: 'settingsProjectDataSource', label: 'Settings Project Data Source', external: false },
  // owner: design team / controls extra mock projects toggle in preferences
  { key: 'settingsExtraMockProjects', label: 'Settings Extra Mock Projects', external: false },
  // owner: design team / controls viewer mode toggle in preferences
  { key: 'settingsViewerMode', label: 'Settings Viewer Mode', external: false },
  // owner: design team / controls shop floor quick action in preferences
  { key: 'settingsShopFloorMode', label: 'Settings Shop Floor Mode', external: false },
  // owner: design team / app settings subsection controls
  { key: 'settingsProfile', label: 'Settings Profile', external: false },
  // owner: design team / app settings subsection controls
  { key: 'settingsPreferences', label: 'Settings Preferences', external: false },
  // owner: design team / app settings subsection controls
  { key: 'settingsNotifications', label: 'Settings Notifications', external: false },
  // owner: design team / app settings subsection controls
  { key: 'settingsSecurity', label: 'Settings Security', external: false },
  // owner: design team / app settings subsection controls
  { key: 'settingsShopStructure', label: 'Settings Shop Structure', external: false },
  // owner: design team / app settings subsection controls
  { key: 'settingsRoutingRules', label: 'Settings Routing Rules', external: false },
  // owner: design team / app settings subsection controls
  { key: 'settingsTeamMembers', label: 'Settings Team Members', external: false },
  // owner: design team / app settings subsection controls
  { key: 'settingsWorkflows', label: 'Settings Workflows', external: false },
  // owner: design team / app settings subsection controls
  { key: 'settingsUsers', label: 'Settings Users', external: false },
  // owner: design team / app settings subsection controls
  { key: 'settingsRolesPermissions', label: 'Settings Roles Permissions', external: false },
  // owner: design team / app settings subsection controls
  { key: 'settingsPermissionsMatrix', label: 'Settings Permissions Matrix', external: false },
  // owner: design team / app settings subsection controls
  { key: 'settingsLicensing', label: 'Settings Licensing', external: false },
  // owner: design team / app settings subsection controls
  { key: 'settingsCadBim', label: 'Settings CAD BIM', external: false },
  // owner: design team / app settings subsection controls
  { key: 'settingsTrimbleConnect', label: 'Settings Trimble Connect', external: false },
  // owner: design team / app settings subsection controls
  { key: 'settingsProjectSight', label: 'Settings ProjectSight', external: false },
  // owner: design team / app settings subsection controls
  { key: 'settingsAiFeatures', label: 'Settings AI Features', external: false },
  // owner: design team / app settings subsection controls
  { key: 'settingsAiBehavior', label: 'Settings AI Behavior', external: false },
  // owner: design team / app settings subsection controls
  { key: 'settingsAiTraining', label: 'Settings AI Training', external: false },
  // owner: design team / app settings subsection controls
  { key: 'settingsAiApi', label: 'Settings AI API', external: false },
  // owner: design team / app settings subsection controls
  { key: 'settingsBackupRecovery', label: 'Settings Backup Recovery', external: false },
  // owner: design team / fine-grained viewer controls
  { key: 'viewerBomTab', label: 'Viewer BOM Tab', external: false },
  // owner: design team / fine-grained viewer controls
  { key: 'viewerFiltersTab', label: 'Viewer Filters Tab', external: false },
  // owner: design team / fine-grained viewer controls
  { key: 'viewerAppearanceTab', label: 'Viewer Appearance Tab', external: false },
  // owner: design team / viewer panel controls remain internal by default
  { key: 'viewerAssembliesPanel', label: 'Viewer Assemblies Panel', external: false },
  // owner: design team / viewer panel controls remain internal by default
  { key: 'viewerWorkPackagesPanel', label: 'Viewer Work Packages Panel', external: false },
  // owner: design team / viewer panel controls remain internal by default
  { key: 'viewerProjectDataPanel', label: 'Viewer Project Data Panel', external: false },
  // owner: design team / ingestion/classification flow still in validation
  { key: 'viewerModelIngestion', label: 'Viewer Model Ingestion', external: false },
] as const;
const FLAG_KEY_SET = new Set<FeatureFlagKey>(FLAG_DEFS.map((def) => def.key));

export type FeatureVisibilityPresetId = 'internal-all' | 'may26-shareout' | 'developer-default';

export interface FeatureVisibilityPreset {
  id: FeatureVisibilityPresetId;
  label: string;
  description: string;
  overrides: Record<FeatureFlagKey, boolean>;
}

const buildAllFlags = (visible: boolean): Record<FeatureFlagKey, boolean> =>
  FLAG_DEFS.reduce<Record<FeatureFlagKey, boolean>>((acc, def) => {
    acc[def.key] = visible;
    return acc;
  }, {} as Record<FeatureFlagKey, boolean>);

const MAY26_VISIBLE_FLAGS = new Set<FeatureFlagKey>([
  'viewer3d',
  'shopFloor',
  'shopFloorKanban',
  'shopFloorFocusView',
  'shopFloorFiltersPanel',
  'focus',
  'homePage',
  'homeActiveProjects',
  'homeActiveWorkPackages',
  'homeIssuesContent',
  'navbarNotifications',
  'projectsPage',
  'projectCreate',
  'projectWizardTags',
  'projectWizardLocation',
  'projectWizardContacts',
  'projectWizardDecisionPage',
  'projectCorsaViews',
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
  'projectsToolbarPanel',
  'projectsSideFilters',
  'projectsSettings',
  'projectsCardEdit',
  'projectsCardPreview',
  'workPackagesPage',
  'workPackagesBoardView',
  'workPackagesReleaseToShop',
  'workPackagesToolbarPanel',
  'workPackagesCreate',
  'workPackagesFilterToolbar',
  'workPackagesTableView',
  'workPackagesFilterBar',
  'workPackagesSettingsToolbar',
  'workPackagesEdit',
  'workPackagesDelete',
  'settingsPage',
  'settingsShopSetup',
  'settingsStandards',
  'settingsTags',
  'settingsTemplates',
  'settingsDevPreferences',
  'settingsProjectDataSource',
  'settingsViewerMode',
  'settingsShopFloorMode',
  'settingsProfile',
  'settingsPreferences',
  'settingsNotifications',
  'settingsSecurity',
  'settingsShopStructure',
  'settingsRoutingRules',
  'viewerBomTab',
  'viewerFiltersTab',
  'viewerAppearanceTab',
  'viewerAssembliesPanel',
  'viewerWorkPackagesPanel',
  'viewerProjectDataPanel',
  'viewerModelIngestion',
]);

const buildMay26ShareoutFlags = (): Record<FeatureFlagKey, boolean> =>
  FLAG_DEFS.reduce<Record<FeatureFlagKey, boolean>>((acc, def) => {
    acc[def.key] = MAY26_VISIBLE_FLAGS.has(def.key);
    return acc;
  }, {} as Record<FeatureFlagKey, boolean>);

const PRESETS: readonly FeatureVisibilityPreset[] = [
  {
    id: 'internal-all',
    label: 'Internal All',
    description: 'Show every feature flag for internal design and development.',
    overrides: buildAllFlags(true),
  },
  {
    id: 'may26-shareout',
    label: 'May26 Shareout',
    description: 'Curated profile for stakeholder shareout with stable demo-safe paths.',
    overrides: buildMay26ShareoutFlags(),
  },
  {
    id: 'developer-default',
    label: 'Developer Default',
    description: 'Daily internal baseline while preserving advanced controls and WIP routing.',
    overrides: buildAllFlags(true),
  },
];

const DEFAULT_PRESET_MAP = PRESETS.reduce<Record<FeatureVisibilityPresetId, FeatureVisibilityPreset>>((acc, preset) => {
  acc[preset.id] = preset;
  return acc;
}, {} as Record<FeatureVisibilityPresetId, FeatureVisibilityPreset>);

/**
 * The preset whose overrides determine external visibility on stg/prod builds.
 * Change this value to switch which feature set is deployed to external users.
 * PR descriptions should call out when this value changes so Adrian can review.
 */
export const EXTERNAL_PRESET_ID: FeatureVisibilityPresetId = 'may26-shareout';
export const DEPLOYED_PRESET_ID: FeatureVisibilityPresetId = EXTERNAL_PRESET_ID;

/**
 * Generate a markdown summary of a preset's flag states for PR descriptions.
 * Groups flags into "Visible" and "Hidden" categories.
 */
export function generatePresetSummary(presetId: FeatureVisibilityPresetId): string {
  const preset = DEFAULT_PRESET_MAP[presetId];
  if (!preset) return `Unknown preset: ${presetId}`;
  const visible: string[] = [];
  const hidden: string[] = [];
  for (const def of FLAG_DEFS) {
    if (preset.overrides[def.key]) {
      visible.push(def.label);
    } else {
      hidden.push(def.label);
    }
  }
  const lines = [
    `## Feature Visibility: ${preset.label}`,
    '',
    `> ${preset.description}`,
    '',
    `**Visible features (${visible.length}):** ${visible.join(', ')}`,
    '',
    `**Hidden features (${hidden.length}):** ${hidden.join(', ')}`,
  ];
  return lines.join('\n');
}

@Injectable({ providedIn: 'root' })
export class FeatureVisibilityService {
  private readonly environmentType = inject(FEATURE_VISIBILITY_ENV_TYPE, { optional: true }) ?? 'dev';
  readonly baseMode: EnvMode = resolveEnvironmentMode(this.environmentType);
  readonly canUseLocalOverrides = this.baseMode === 'internal';

  private readonly previewExternalMode = signal(this.loadPreviewMode());
  private readonly overrides = signal<Partial<Record<FeatureFlagKey, boolean>>>(this.loadOverrides());
  private readonly activePresetId = signal<FeatureVisibilityPresetId | null>(this.loadActivePresetId());
  private readonly presetDefinitions = signal<ReadonlyArray<FeatureVisibilityPreset>>(this.loadPresetDefinitions());

  readonly isExternalMode = computed(() => this.baseMode === 'external' || this.previewExternalMode());
  readonly isInternalMode = computed(() => !this.isExternalMode());

  readonly isPreviewExternalMode = computed(() => this.previewExternalMode());
  readonly hasAnyOverrides = computed(() => this.previewExternalMode() || Object.keys(this.overrides()).length > 0);
  readonly presets = computed(() => this.presetDefinitions());
  readonly activePreset = computed(() => this.getPresetById(this.activePresetId()));
  readonly isActivePresetCustomized = computed(() => {
    const preset = this.activePreset();
    if (!preset) return false;
    const expected = preset.overrides;
    const current = this.overrides();
    return FLAG_DEFS.some((def) => current[def.key] !== expected[def.key]);
  });

  private readonly flagSignals = new Map<FeatureFlagKey, Signal<boolean>>(
    FLAG_DEFS.map((def) => [def.key, computed(() => this.resolveFlag(def.key))])
  );

  readonly flags = computed<FeatureFlagViewModel[]>(() =>
    FLAG_DEFS.map((def) => {
      const visible = this.resolveFlag(def.key);
      const deployedPreset = DEFAULT_PRESET_MAP[EXTERNAL_PRESET_ID];
      const deployedVisible = deployedPreset?.overrides[def.key] ?? false;
      return {
        ...def,
        visible,
        overridden: this.overrides()[def.key] !== undefined,
        differsFromDeployed: visible !== deployedVisible,
      };
    })
  );

  isVisible(key: FeatureFlagKey): Signal<boolean> {
    return this.flagSignals.get(key)!;
  }

  getParentFlag(key: FeatureFlagKey): FeatureFlagKey | null {
    return getParentFlag(key);
  }

  isParentDisabled(key: FeatureFlagKey): boolean {
    const parent = getParentFlag(key);
    if (!parent) return false;
    return !this.isVisible(parent)();
  }

  enableExternalPreview(enabled: boolean): void {
    if (!this.canUseLocalOverrides) return;
    this.previewExternalMode.set(enabled);
    this.persistPreviewMode();
  }

  setOverride(key: FeatureFlagKey, visible: boolean): void {
    if (!this.canUseLocalOverrides) return;
    if (key === 'featureVisibilityControls') return;
    this.overrides.update((current) => ({ ...current, [key]: visible }));
    this.persistOverrides();
  }

  clearOverride(key: FeatureFlagKey): void {
    if (!this.canUseLocalOverrides) return;
    if (key === 'featureVisibilityControls') return;
    this.overrides.update((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
    this.persistOverrides();
  }

  resetToEnvironmentDefaults(): void {
    if (!this.canUseLocalOverrides) return;
    this.previewExternalMode.set(false);
    this.overrides.set({});
    this.activePresetId.set(null);
    this.persistPreviewMode();
    this.persistOverrides();
    this.persistActivePresetId();
  }

  getPresets(): readonly FeatureVisibilityPreset[] {
    return PRESETS;
  }

  setActivePreset(presetId: FeatureVisibilityPresetId): void {
    this.applyPreset(presetId);
  }

  applyPreset(presetId: FeatureVisibilityPresetId): void {
    if (!this.canUseLocalOverrides) return;
    const preset = this.getPresetById(presetId);
    if (!preset) return;
    this.previewExternalMode.set(false);
    this.overrides.set({ ...preset.overrides });
    this.activePresetId.set(preset.id);
    this.persistPreviewMode();
    this.persistOverrides();
    this.persistActivePresetId();
  }

  saveCurrentStateToPreset(presetId: FeatureVisibilityPresetId): void {
    if (!this.canUseLocalOverrides) return;
    const preset = this.getPresetById(presetId);
    if (!preset) return;
    const current = this.overrides();
    const nextOverrides = FLAG_DEFS.reduce<Record<FeatureFlagKey, boolean>>((acc, def) => {
      acc[def.key] = current[def.key] ?? this.resolveFlag(def.key);
      return acc;
    }, {} as Record<FeatureFlagKey, boolean>);

    this.presetDefinitions.update((definitions) =>
      definitions.map((existing) => (existing.id === presetId ? { ...existing, overrides: nextOverrides } : existing))
    );
    this.persistPresetDefinitions();
    this.activePresetId.set(presetId);
    this.persistActivePresetId();
  }

  resetPresetToDefault(presetId: FeatureVisibilityPresetId): void {
    if (!this.canUseLocalOverrides) return;
    const defaultPreset = DEFAULT_PRESET_MAP[presetId];
    if (!defaultPreset) return;
    this.presetDefinitions.update((definitions) =>
      definitions.map((existing) => (existing.id === presetId ? { ...defaultPreset } : existing))
    );
    this.persistPresetDefinitions();
    if (this.activePresetId() === presetId) {
      this.applyPreset(presetId);
    }
  }

  private resolveFlag(key: FeatureFlagKey): boolean {
    return this.resolveFlagWithDependencies(key, new Set());
  }

  private resolveFlagWithDependencies(key: FeatureFlagKey, visited: Set<FeatureFlagKey>): boolean {
    if (!FLAG_KEY_SET.has(key)) return true;
    if (visited.has(key)) return true;
    visited.add(key);

    const ownValue = this.resolveOwnFlag(key);
    if (!ownValue) return false;

    const parent = getParentFlag(key);
    if (!parent) return true;
    return this.resolveFlagWithDependencies(parent, visited);
  }

  private resolveOwnFlag(key: FeatureFlagKey): boolean {
    if (key === 'featureVisibilityControls') {
      return this.canUseLocalOverrides;
    }

    const override = this.overrides()[key];
    if (override !== undefined) return override;

    if (this.isInternalMode()) return true;

    const externalPreset = DEFAULT_PRESET_MAP[EXTERNAL_PRESET_ID];
    return externalPreset?.overrides[key] ?? false;
  }

  private loadPreviewMode(): boolean {
    if (!this.canUseLocalOverrides || typeof window === 'undefined') return false;
    return window.localStorage.getItem(PREVIEW_MODE_STORAGE_KEY) === 'true';
  }

  private loadOverrides(): Partial<Record<FeatureFlagKey, boolean>> {
    if (!this.canUseLocalOverrides || typeof window === 'undefined') return {};

    const raw = window.localStorage.getItem(FEATURE_OVERRIDES_STORAGE_KEY);
    if (!raw) return {};

    try {
      const parsed = JSON.parse(raw) as Partial<Record<FeatureFlagKey, boolean>>;
      if (!parsed || typeof parsed !== 'object') return {};

      const allowedKeys = new Set<FeatureFlagKey>(FLAG_DEFS.map((d) => d.key));
      return Object.entries(parsed).reduce<Partial<Record<FeatureFlagKey, boolean>>>((acc, [key, value]) => {
        if (allowedKeys.has(key as FeatureFlagKey) && typeof value === 'boolean') {
          acc[key as FeatureFlagKey] = value;
        }
        return acc;
      }, {});
    } catch {
      return {};
    }
  }

  private persistPreviewMode(): void {
    if (!this.canUseLocalOverrides || typeof window === 'undefined') return;
    window.localStorage.setItem(PREVIEW_MODE_STORAGE_KEY, String(this.previewExternalMode()));
  }

  private persistOverrides(): void {
    if (!this.canUseLocalOverrides || typeof window === 'undefined') return;
    window.localStorage.setItem(FEATURE_OVERRIDES_STORAGE_KEY, JSON.stringify(this.overrides()));
  }

  private loadPresetDefinitions(): ReadonlyArray<FeatureVisibilityPreset> {
    if (!this.canUseLocalOverrides || typeof window === 'undefined') return PRESETS;
    const raw = window.localStorage.getItem(PRESET_DEFINITIONS_STORAGE_KEY);
    if (!raw) return PRESETS;
    try {
      const parsed = JSON.parse(raw) as Array<Partial<FeatureVisibilityPreset>>;
      if (!Array.isArray(parsed)) return PRESETS;
      const allowedKeys = new Set<FeatureFlagKey>(FLAG_DEFS.map((d) => d.key));
      const parsedById = new Map(parsed.map((item) => [item.id, item]));
      return PRESETS.map((preset) => {
        const stored = parsedById.get(preset.id);
        if (!stored?.overrides || typeof stored.overrides !== 'object') {
          return preset;
        }
        const overrides = FLAG_DEFS.reduce<Record<FeatureFlagKey, boolean>>((acc, def) => {
          const value = (stored.overrides as Record<string, unknown>)[def.key];
          acc[def.key] = typeof value === 'boolean' ? value : preset.overrides[def.key];
          return acc;
        }, {} as Record<FeatureFlagKey, boolean>);
        for (const key of Object.keys(stored.overrides as Record<string, unknown>)) {
          if (!allowedKeys.has(key as FeatureFlagKey)) {
            return preset;
          }
        }
        return {
          ...preset,
          label: typeof stored.label === 'string' ? stored.label : preset.label,
          description: typeof stored.description === 'string' ? stored.description : preset.description,
          overrides,
        };
      });
    } catch {
      return PRESETS;
    }
  }

  private persistPresetDefinitions(): void {
    if (!this.canUseLocalOverrides || typeof window === 'undefined') return;
    window.localStorage.setItem(PRESET_DEFINITIONS_STORAGE_KEY, JSON.stringify(this.presetDefinitions()));
  }

  private loadActivePresetId(): FeatureVisibilityPresetId | null {
    if (!this.canUseLocalOverrides || typeof window === 'undefined') return null;
    const stored = window.localStorage.getItem(ACTIVE_PRESET_STORAGE_KEY);
    if (!stored) return null;
    return DEFAULT_PRESET_MAP[stored as FeatureVisibilityPresetId] ? (stored as FeatureVisibilityPresetId) : null;
  }

  private persistActivePresetId(): void {
    if (!this.canUseLocalOverrides || typeof window === 'undefined') return;
    const presetId = this.activePresetId();
    if (!presetId) {
      window.localStorage.removeItem(ACTIVE_PRESET_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(ACTIVE_PRESET_STORAGE_KEY, presetId);
  }

  private getPresetById(presetId: FeatureVisibilityPresetId | null): FeatureVisibilityPreset | null {
    if (!presetId) return null;
    return this.presetDefinitions().find((preset) => preset.id === presetId) ?? null;
  }
}
