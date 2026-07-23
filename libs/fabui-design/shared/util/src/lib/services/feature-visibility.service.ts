import { Injectable, InjectionToken, Signal, computed, inject, signal } from '@angular/core';
import { EnvMode, resolveEnvironmentMode } from '../helpers/environment-mode.helper';
import { STORAGE_KEYS } from '../constants/storage-keys.constants';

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
  | 'projectDetails'
  | 'projectDetailsDashboard'
  | 'projectDetailsCorsaViews'
  | 'projectDetailsFilesTab'
  | 'projectDetailsWorkPackages'
  | 'projectDetailsBomTab'
  | 'projectDetailsActivityTab'
  | 'projectDetailsInfoPanel'
  | 'projectDetailsDashboardStatusBanner'
  | 'projectDetailsDashboardStats'
  | 'projectDetailsDashboardWorkPackages'
  | 'projectDetailsDashboard3dModels'
  | 'projectDetailsEdit'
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
  | 'settingsShopFloorMode'
  | 'settingsProfile'
  | 'settingsPreferences'
  | 'settingsNotifications'
  | 'settingsSecurity'
  | 'settingsShopStructure'
  | 'settingsRoutingRules'
  | 'settingsTeamMembers'
  | 'settingsWorkflows'
  | 'settingsViewerMode'
  | 'settingsCheckpointPool'
  | 'settingsWorkflowBuilder'
  | 'workshopOverview'
  | 'workshopOverviewFilters'
  | 'workshopOverviewBottlenecks'
  | 'workshopOverviewDetailPanel'
  | 'workshopOverviewKanban'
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
  | 'viewerModelIngestion'
  | 'viewerSimplifiedIngestion'
  | 'viewerOutdatedModelDemo'
  | 'viewerNewModelDemo';

export interface FeatureFlagDefinition {
  key: FeatureFlagKey;
  label: string;
  description?: string;
  external: boolean;
}

export interface FeatureFlagViewModel extends FeatureFlagDefinition {
  visible: boolean;
  overridden: boolean;
  differsFromDeployed: boolean;
  differsFromDevDeployment: boolean;
  differsFromProdDeployment: boolean;
}

export const FEATURE_VISIBILITY_ENV_TYPE = new InjectionToken<string>('FEATURE_VISIBILITY_ENV_TYPE');

const PREVIEW_MODE_STORAGE_KEY = 'fabui_feature_visibility_preview_external_mode';
const FEATURE_OVERRIDES_STORAGE_KEY = 'fabui_feature_visibility_overrides';
const ACTIVE_PRESET_STORAGE_KEY = 'fabui_feature_visibility_active_preset';
const PRESET_DEFINITIONS_STORAGE_KEY = 'fabui_feature_visibility_preset_definitions';
const EXTERNAL_PRESET_OVERRIDE_STORAGE_KEY = 'fabui_feature_visibility_external_preset_override';

export type ShareTargetEnvironment = 'dev' | 'stg' | 'prod';
export type PresetShareTarget = 'local' | ShareTargetEnvironment;

export const EXTERNAL_SHARE_BASE_URLS: Readonly<Record<ShareTargetEnvironment, string>> = {
  dev: 'https://dev-fabui-design.mepdevelopment.net',
  stg: 'https://stg-fabui-design.mepdevelopment.net',
  prod: 'https://fabui-design.trimbleplatform.net',
};

export const FEATURE_VISIBILITY_URL_PARAMS = {
  preset: 'fv-preset',
  state: 'fv-state',
  prefs: 'fv-prefs',
} as const;

export interface FeatureVisibilityShareUrlOptions {
  baseUrl?: string;
  includePreferences?: boolean;
}

const FLAG_DEPENDENCIES: Partial<Record<FeatureFlagKey, FeatureFlagKey>> = {
  homeStats: 'homePage',
  homeActiveProjects: 'homePage',
  homeActiveWorkPackages: 'homePage',
  homeIssuesWidget: 'homePage',
  homeIssuesContent: 'homePage',
  navbarNotifications: 'homePage',

  projectCreate: 'projectsPage',
  projectDetails: 'projectsPage',
  projectDetailsDashboard: 'projectDetails',
  projectDetailsCorsaViews: 'projectDetails',
  projectDetailsFilesTab: 'projectDetails',
  projectDetailsWorkPackages: 'projectDetails',
  projectDetailsBomTab: 'projectDetails',
  projectDetailsActivityTab: 'projectDetails',
  projectDetailsInfoPanel: 'projectDetails',
  projectDetailsDashboardStatusBanner: 'projectDetailsDashboard',
  projectDetailsDashboardStats: 'projectDetailsDashboard',
  projectDetailsDashboardWorkPackages: 'projectDetailsDashboard',
  projectDetailsDashboard3dModels: 'projectDetailsDashboard',
  projectDetailsEdit: 'projectDetails',
  projectsFilterBar: 'projectsPage',
  projectsCardView: 'projectsPage',
  projectsTableView: 'projectsPage',
  projectsToolbarPanel: 'projectsPage',
  projectsSideFilters: 'projectsToolbarPanel',
  projectsSettings: 'projectsToolbarPanel',
  projectsCardEdit: 'projectsPage',
  projectsCardPreview: 'projectsPage',
  projectSettings: 'projectsPage',

  featureVisibilityControls: 'settingsPage',

  settingsProfile: 'settingsPage',
  settingsPreferences: 'settingsPage',
  settingsNotifications: 'settingsPage',
  settingsSecurity: 'settingsPage',
  settingsShopSetup: 'settingsPage',
  settingsShopStructure: 'settingsShopSetup',
  settingsRoutingRules: 'settingsShopSetup',
  settingsTeamMembers: 'settingsShopSetup',
  settingsWorkflows: 'settingsShopSetup',
  settingsCheckpointPool: 'settingsWorkflows',
  settingsWorkflowBuilder: 'settingsWorkflows',
  workshopOverview: 'workPackagesPage',
  workshopOverviewFilters: 'workshopOverview',
  workshopOverviewBottlenecks: 'workshopOverview',
  workshopOverviewDetailPanel: 'workshopOverview',
  workshopOverviewKanban: 'workshopOverview',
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
  settingsShopFloorMode: 'settingsDevPreferences',
  settingsBackupRecovery: 'settingsPage',

  viewerBomTab: 'viewer3d',
  viewerFiltersTab: 'viewer3d',
  viewerAppearanceTab: 'viewer3d',
  viewerAssembliesPanel: 'viewer3d',
  viewerWorkPackagesPanel: 'viewer3d',
  viewerProjectDataPanel: 'viewer3d',
  viewerModelIngestion: 'viewer3d',
  viewerSimplifiedIngestion: 'viewer3d',
  viewerOutdatedModelDemo: 'viewer3d',
  viewerNewModelDemo: 'viewer3d',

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
  {
    key: 'viewer3d',
    label: 'Viewer 3D',
    description: 'Enables the 3D model viewer and its navigation route.',
    external: false,
  },
  {
    key: 'shopFloor',
    label: 'Shop Floor',
    description: 'Enables the Shop Floor page and its nav entry.',
    external: false,
  },
  {
    key: 'shopFloorKanban',
    label: 'Shop Floor Kanban',
    description: 'Shows the Kanban board layout within Shop Floor.',
    external: false,
  },
  {
    key: 'shopFloorFocusView',
    label: 'Shop Floor Focus View',
    description: 'Enables the focus deep-link view on Shop Floor items.',
    external: false,
  },
  {
    key: 'shopFloorFiltersPanel',
    label: 'Shop Floor Filters Panel',
    description: 'Shows the side filter panel on the Shop Floor page.',
    external: false,
  },
  { key: 'focus', label: 'Focus', description: 'Enables the Focus mode workflow and entry point.', external: false },
  {
    key: 'uiComponentsDemo',
    label: 'UI Components Demo',
    description: 'Internal design showcase for UI components — not for external demos.',
    external: false,
  },
  {
    key: 'featureVisibilityControls',
    label: 'Feature Visibility Controls',
    description: 'Shows the Feature Visibility section in Settings. Turn off to hide it from external users.',
    external: false,
  },
  { key: 'homePage', label: 'Home Page', description: 'Enables the Home page route and nav item.', external: false },
  {
    key: 'homeStats',
    label: 'Home Stats',
    description: 'Shows summary stat cards (packages, projects) on the Home dashboard.',
    external: false,
  },
  {
    key: 'homeActiveProjects',
    label: 'Home Active Projects',
    description: 'Shows the Active Projects widget on the Home dashboard.',
    external: false,
  },
  {
    key: 'homeActiveWorkPackages',
    label: 'Home Active Work Packages',
    description: 'Shows the Active Work Packages widget on the Home dashboard.',
    external: false,
  },
  {
    key: 'homeIssuesWidget',
    label: 'Home Issues Widget',
    description: 'Shows the Issues feed widget on the Home dashboard.',
    external: false,
  },
  {
    key: 'homeIssuesContent',
    label: 'Home Issues Real Content',
    description: 'When off, the Issues widget shows a "Coming Soon" placeholder instead of real data.',
    external: false,
  },
  {
    key: 'navbarNotifications',
    label: 'Navbar Notifications',
    description: 'Shows the notifications bell icon in the top navigation bar.',
    external: false,
  },
  {
    key: 'projectsPage',
    label: 'Projects Page',
    description: 'Enables the Projects listing page route and nav item.',
    external: false,
  },
  {
    key: 'projectCreate',
    label: 'Project Create',
    description: 'Shows the button to create a new project.',
    external: false,
  },
  {
    key: 'projectWizardIntegrations',
    label: 'Project Wizard — Integrations Step',
    description: 'Shows the Integrations configuration step in the new project wizard.',
    external: false,
  },
  {
    key: 'projectWizardTags',
    label: 'Project Wizard — Tags Step',
    description: 'Shows the Tags selection step in the new project wizard.',
    external: false,
  },
  {
    key: 'projectWizardLocation',
    label: 'Project Wizard — Location Step',
    description: 'Shows the Location step in the new project wizard.',
    external: false,
  },
  {
    key: 'projectWizardContacts',
    label: 'Project Wizard — Contacts Step',
    description: 'Shows the Key Contacts step in the new project wizard.',
    external: false,
  },
  {
    key: 'projectWizardDecisionPage',
    label: 'Project Wizard — Decision Page',
    description: 'Shows the intro decision page (New vs Connect Existing) when starting a project.',
    external: false,
  },
  {
    key: 'projectWizardConnectExisting',
    label: 'Project Wizard — Connect Existing',
    description: 'Enables the "Connect to Existing" option in the wizard. Off shows it as "Coming Soon".',
    external: false,
  },
  {
    key: 'projectDetails',
    label: 'Project Details',
    description: 'Enables the project details page and its top-level shell.',
    external: false,
  },
  {
    key: 'projectDetailsDashboard',
    label: 'Project Details — Dashboard Tab',
    description: 'Shows the Dashboard tab in the project details view.',
    external: false,
  },
  {
    key: 'projectDetailsCorsaViews',
    label: 'Project Details — Corsa Views Tab',
    description: 'Shows the Corsa Views tab in the project details view.',
    external: false,
  },
  {
    key: 'projectDetailsFilesTab',
    label: 'Project Details — Files Tab',
    description: 'Shows the Files tab in the project details view.',
    external: false,
  },
  {
    key: 'projectDetailsWorkPackages',
    label: 'Project Details — Work Packages Tab',
    description: 'Shows the Work Packages tab in the project details view.',
    external: false,
  },
  {
    key: 'projectDetailsBomTab',
    label: 'Project Details — Bill of Materials Tab',
    description: 'Shows the BOM tab in the project details view.',
    external: false,
  },
  {
    key: 'projectDetailsActivityTab',
    label: 'Project Details — Activity Tab',
    description: 'Shows the Activity tab in the project details view.',
    external: false,
  },
  {
    key: 'projectDetailsInfoPanel',
    label: 'Project Details — Info Panel',
    description: 'Shows the collapsible info panel in the right toolbar of project details.',
    external: false,
  },
  {
    key: 'projectDetailsDashboardStatusBanner',
    label: 'Project Details Dashboard — Status Banner',
    description: 'Shows the project status banner with completion summary on the dashboard.',
    external: false,
  },
  {
    key: 'projectDetailsDashboardStats',
    label: 'Project Details Dashboard — Stats',
    description: 'Shows stat summary cards on the project dashboard.',
    external: false,
  },
  {
    key: 'projectDetailsDashboardWorkPackages',
    label: 'Project Details Dashboard — Work Packages',
    description: 'Shows the Work Packages section on the project dashboard.',
    external: false,
  },
  {
    key: 'projectDetailsDashboard3dModels',
    label: 'Project Details Dashboard — 3D Models',
    description: 'Shows the 3D Models section on the project dashboard.',
    external: false,
  },
  {
    key: 'projectDetailsEdit',
    label: 'Project Details — Edit',
    description: 'Shows the edit action button in the project details header.',
    external: false,
  },
  {
    key: 'projectSettings',
    label: 'Project Settings',
    description: 'Enables access to the Project Settings page.',
    external: false,
  },
  {
    key: 'projectSettingsGeneral',
    label: 'Project Settings — General',
    description: 'Shows the General tab in Project Settings.',
    external: false,
  },
  {
    key: 'projectSettingsLocation',
    label: 'Project Settings — Location',
    description: 'Shows the Location tab in Project Settings.',
    external: false,
  },
  {
    key: 'projectSettingsKeyContacts',
    label: 'Project Settings — Key Contacts',
    description: 'Shows the Key Contacts tab in Project Settings.',
    external: false,
  },
  {
    key: 'projectSettingsTags',
    label: 'Project Settings — Tags',
    description: 'Shows the Tags tab in Project Settings.',
    external: false,
  },
  {
    key: 'projectSettingsMoreDetails',
    label: 'Project Settings — More Details',
    description: 'Shows the More Details tab in Project Settings.',
    external: false,
  },
  {
    key: 'projectSettingsNotifications',
    label: 'Project Settings — Notifications',
    description: 'Shows the Notifications tab in Project Settings.',
    external: false,
  },
  {
    key: 'projectSettingsDangerZone',
    label: 'Project Settings — Danger Zone',
    description: 'Shows the Danger Zone (destructive actions) tab in Project Settings.',
    external: false,
  },
  {
    key: 'projectSettingsIntegrations',
    label: 'Project Settings — Integrations',
    description: 'Shows the Integrations tab in Project Settings.',
    external: false,
  },
  {
    key: 'projectsFilterBar',
    label: 'Projects — Filter Bar',
    description: 'Shows the inline filter bar at the top of the Projects page.',
    external: false,
  },
  {
    key: 'projectsCardView',
    label: 'Projects — Card View',
    description: 'Enables the card/grid view layout on the Projects page.',
    external: false,
  },
  {
    key: 'projectsTableView',
    label: 'Projects — Table View',
    description: 'Enables the table/list view layout on the Projects page.',
    external: false,
  },
  {
    key: 'projectsToolbarPanel',
    label: 'Projects — Toolbar Panel',
    description: 'Shows the side toolbar and collapsible panel shell on the Projects page.',
    external: false,
  },
  {
    key: 'projectsSideFilters',
    label: 'Projects — Side Filters',
    description: 'Shows the collapsible side filter panel on the Projects page.',
    external: false,
  },
  {
    key: 'projectsSettings',
    label: 'Projects — Settings Panel',
    description: 'Shows the settings panel accessible from the Projects toolbar.',
    external: false,
  },
  {
    key: 'projectsCardEdit',
    label: 'Projects — Card Edit',
    description: 'Shows the edit action on project cards in the grid view.',
    external: false,
  },
  {
    key: 'projectsCardPreview',
    label: 'Projects — Card Preview',
    description: 'Shows the preview action on project cards in the grid view.',
    external: false,
  },
  {
    key: 'workPackagesPage',
    label: 'Work Packages Page',
    description: 'Enables the Work Packages page route and nav item.',
    external: false,
  },
  {
    key: 'workPackagesBoardView',
    label: 'Work Packages — Priority Board',
    description: 'Shows the priority board (Kanban-style) layout for Work Packages.',
    external: false,
  },
  {
    key: 'workPackagesReleaseToShop',
    label: 'Work Packages — Release to Shop',
    description: 'Shows the "Release to Shop" action button on work packages.',
    external: false,
  },
  {
    key: 'workPackagesToolbarPanel',
    label: 'Work Packages — Toolbar Panel',
    description: 'Shows the side toolbar and collapsible panel shell on the Work Packages page.',
    external: false,
  },
  {
    key: 'workPackagesCreate',
    label: 'Work Packages — Create',
    description: 'Shows the button to create a new work package.',
    external: false,
  },
  {
    key: 'workPackagesFilterToolbar',
    label: 'Work Packages — Filter Toolbar',
    description: 'Shows the filter toolbar with advanced facet controls on Work Packages.',
    external: false,
  },
  {
    key: 'workPackagesTableView',
    label: 'Work Packages — Table View',
    description: 'Enables the table layout on the Work Packages page.',
    external: false,
  },
  {
    key: 'workPackagesFilterBar',
    label: 'Work Packages — Filter Bar',
    description: 'Shows the inline filter bar at the top of the Work Packages page.',
    external: false,
  },
  {
    key: 'workPackagesSettingsToolbar',
    label: 'Work Packages — Settings Toolbar',
    description: 'Shows the settings gear icon in the Work Packages toolbar.',
    external: false,
  },
  {
    key: 'workPackagesEdit',
    label: 'Work Packages — Edit',
    description: 'Shows the edit action on work package rows or cards.',
    external: false,
  },
  {
    key: 'workPackagesDelete',
    label: 'Work Packages — Delete',
    description: 'Shows the delete action on work package rows or cards.',
    external: false,
  },
  {
    key: 'settingsPage',
    label: 'Settings Page',
    description: 'Enables the Settings page route and nav item.',
    external: false,
  },
  {
    key: 'settingsShopSetup',
    label: 'Settings — Shop Setup',
    description: 'Shows the Shop Setup section group in Settings (shop structure, routing, team, workflows).',
    external: false,
  },
  {
    key: 'settingsUsersRoles',
    label: 'Settings — Users & Roles',
    description: 'Shows the Users & Roles section group in Settings.',
    external: false,
  },
  {
    key: 'settingsAiConfig',
    label: 'Settings — AI Configuration',
    description: 'Shows the AI Configuration section group in Settings.',
    external: false,
  },
  {
    key: 'settingsIntegrations',
    label: 'Settings — Integrations',
    description: 'Shows the System Integrations section group in Settings.',
    external: false,
  },
  {
    key: 'settingsStandards',
    label: 'Settings — Standards',
    description: 'Shows the Standards section group in Settings (tags, templates).',
    external: false,
  },
  {
    key: 'settingsTags',
    label: 'Settings — Tags',
    description: 'Shows the Tags management page in Settings.',
    external: false,
  },
  {
    key: 'settingsTemplates',
    label: 'Settings — Templates',
    description: 'Shows the Templates management page in Settings.',
    external: false,
  },
  {
    key: 'settingsTagStorybook',
    label: 'Settings — Tag Storybook',
    description: 'Shows the internal Tag Storybook design reference page in Settings.',
    external: false,
  },
  {
    key: 'settingsProfile',
    label: 'Settings — Profile',
    description: 'Shows the Profile page in Settings.',
    external: false,
  },
  {
    key: 'settingsPreferences',
    label: 'Settings — Preferences',
    description: 'Shows the Preferences page in Settings.',
    external: false,
  },
  {
    key: 'settingsDevPreferences',
    label: 'Settings — Dev Preferences',
    description: 'Shows the developer-only preferences section in Settings.',
    external: false,
  },
  {
    key: 'settingsProjectDataSource',
    label: 'Settings — Project Data Source',
    description: 'Shows the toggle to switch between mock and live project data in Preferences.',
    external: false,
  },
  {
    key: 'settingsExtraMockProjects',
    label: 'Settings — Extra Mock Projects',
    description: 'Shows the toggle to load additional mock projects in Preferences.',
    external: false,
  },
  {
    key: 'settingsShopFloorMode',
    label: 'Settings — Shop Floor Mode',
    description: 'Shows the shop floor quick-action mode toggle in Preferences.',
    external: false,
  },
  {
    key: 'settingsNotifications',
    label: 'Settings — Notifications',
    description: 'Shows the Notifications page in Settings.',
    external: false,
  },
  {
    key: 'settingsSecurity',
    label: 'Settings — Security',
    description: 'Shows the Security page in Settings.',
    external: false,
  },
  {
    key: 'settingsShopStructure',
    label: 'Settings — Shop Structure',
    description: 'Shows the Shop Structure page in the Shop Setup section.',
    external: false,
  },
  {
    key: 'settingsRoutingRules',
    label: 'Settings — Routing Rules',
    description: 'Shows the Routing Rules page in the Shop Setup section.',
    external: false,
  },
  {
    key: 'settingsWorkflows',
    label: 'Settings — Workflows',
    description: 'Shows the Workflows page in the Shop Setup section.',
    external: false,
  },
  {
    key: 'settingsTeamMembers',
    label: 'Settings — Team Members',
    description: 'Shows the Team Members page in the Shop Setup section.',
    external: false,
  },
  {
    key: 'settingsCheckpointPool',
    label: 'Settings — Checkpoint Pool',
    description: 'Shows checkpoint pool admin in the Workflows settings page.',
    external: false,
  },
  {
    key: 'settingsWorkflowBuilder',
    label: 'Settings — Workflow Builder',
    description: 'Shows per-work-area workflow builder in Settings.',
    external: false,
  },
  {
    key: 'workshopOverview',
    label: 'Shop Overview',
    description: 'Enables the Shop Overview page route and nav item.',
    external: false,
  },
  {
    key: 'workshopOverviewFilters',
    label: 'Shop Overview — Filters',
    description: 'Shows the workshop selector and search bar at the top of the Shop Overview page.',
    external: false,
  },
  {
    key: 'workshopOverviewBottlenecks',
    label: 'Shop Overview — Bottleneck Indicators',
    description: 'Highlights bottleneck work packages with a warning icon on the Shop Overview list.',
    external: false,
  },
  {
    key: 'workshopOverviewDetailPanel',
    label: 'Shop Overview — Detail Panel',
    description: 'Enables the expandable detail panel on each work package card showing stats and assembly list.',
    external: false,
  },
  {
    key: 'workshopOverviewKanban',
    label: 'Shop Overview — Stage Kanban',
    description:
      'Shows a stage-based kanban board with a global Queued/In Progress toggle and collapsible checkpoint columns.',
    external: false,
  },
  {
    key: 'settingsUsers',
    label: 'Settings — Users',
    description: 'Shows the Users page in the Users & Roles section.',
    external: false,
  },
  {
    key: 'settingsRolesPermissions',
    label: 'Settings — Roles & Permissions',
    description: 'Shows the Roles & Permissions page in the Users & Roles section.',
    external: false,
  },
  {
    key: 'settingsPermissionsMatrix',
    label: 'Settings — Permissions Matrix',
    description: 'Shows the Permissions Matrix page in the Users & Roles section.',
    external: false,
  },
  {
    key: 'settingsLicensing',
    label: 'Settings — Licensing',
    description: 'Shows the Licensing page in the Users & Roles section.',
    external: false,
  },
  {
    key: 'settingsCadBim',
    label: 'Settings — CAD/BIM',
    description: 'Shows the CAD/BIM Integration page in System Integrations.',
    external: false,
  },
  {
    key: 'settingsTrimbleConnect',
    label: 'Settings — Trimble Connect',
    description: 'Shows the Trimble Connect page in System Integrations.',
    external: false,
  },
  {
    key: 'settingsProjectSight',
    label: 'Settings — ProjectSight',
    description: 'Shows the ProjectSight page in System Integrations.',
    external: false,
  },
  {
    key: 'settingsAiFeatures',
    label: 'Settings — AI Features',
    description: 'Shows the AI Features page in AI Configuration.',
    external: false,
  },
  {
    key: 'settingsAiBehavior',
    label: 'Settings — AI Behavior',
    description: 'Shows the AI Behavior page in AI Configuration.',
    external: false,
  },
  {
    key: 'settingsAiTraining',
    label: 'Settings — AI Training Data',
    description: 'Shows the AI Training Data page in AI Configuration.',
    external: false,
  },
  {
    key: 'settingsAiApi',
    label: 'Settings — AI API Settings',
    description: 'Shows the AI API Settings page in AI Configuration.',
    external: false,
  },
  {
    key: 'settingsBackupRecovery',
    label: 'Settings — Backup & Recovery',
    description: 'Shows the Backup & Recovery page in the Advanced section.',
    external: false,
  },
  {
    key: 'viewerBomTab',
    label: 'Viewer — BOM Tab',
    description: 'Shows the Bill of Materials tab in the 3D viewer side panel.',
    external: false,
  },
  {
    key: 'viewerFiltersTab',
    label: 'Viewer — Filters Tab',
    description: 'Shows the Filters tab in the 3D viewer side panel.',
    external: false,
  },
  {
    key: 'viewerAppearanceTab',
    label: 'Viewer — Appearance Tab',
    description: 'Shows the Appearance tab in the 3D viewer side panel.',
    external: false,
  },
  {
    key: 'viewerAssembliesPanel',
    label: 'Viewer — Assemblies Panel',
    description: 'Shows the Assemblies collapsible panel in the 3D viewer.',
    external: false,
  },
  {
    key: 'viewerWorkPackagesPanel',
    label: 'Viewer — Work Packages Panel',
    description: 'Shows the Work Packages collapsible panel in the 3D viewer.',
    external: false,
  },
  {
    key: 'viewerProjectDataPanel',
    label: 'Viewer — Project Data Panel',
    description: 'Shows the Project Data collapsible panel in the 3D viewer.',
    external: false,
  },
  {
    key: 'viewerModelIngestion',
    label: 'Viewer — Model Ingestion',
    description: 'Shows the model upload and ingestion flow in the 3D viewer.',
    external: false,
  },
  {
    key: 'viewerSimplifiedIngestion',
    label: 'Viewer — Simplified Ingestion',
    description: 'Replaces reference triage with a Yes/No import flow and renames Corsa to Fabrication.',
    external: false,
  },
  {
    key: 'viewerOutdatedModelDemo',
    label: 'Viewer — Outdated Model Demo',
    description: 'Forces the Westminster Pipe Demo 2024 model to appear as outdated for previewing the update pattern.',
    external: false,
  },
  {
    key: 'viewerNewModelDemo',
    label: 'Viewer — New Model Demo',
    description:
      'Forces the WCO 4th Floor Coordination View model to appear in the new model triage section for previewing the triage flow.',
    external: false,
  },
] as const;
const FLAG_KEY_SET = new Set<FeatureFlagKey>(FLAG_DEFS.map((def) => def.key));

export type FeatureVisibilityPresetId = string;

export type ProjectDataSource = 'mock' | 'live';
export interface DeploymentPreferences {
  projectDataSource?: ProjectDataSource;
  extraMockProjects?: boolean;
}

export interface FeatureVisibilityPreset {
  id: FeatureVisibilityPresetId;
  label: string;
  description: string;
  overrides: Record<FeatureFlagKey, boolean>;
  preferences?: DeploymentPreferences;
}

export interface DeploymentPresetTargets {
  dev: FeatureVisibilityPresetId;
  prod: FeatureVisibilityPresetId;
}

const buildPresetFlagsFromVisibleSet = (visibleFlags: ReadonlySet<FeatureFlagKey>): Record<FeatureFlagKey, boolean> =>
  FLAG_DEFS.reduce<Record<FeatureFlagKey, boolean>>(
    (acc, def) => {
      acc[def.key] = visibleFlags.has(def.key);
      return acc;
    },
    {} as Record<FeatureFlagKey, boolean>
  );

const VALID_DATA_SOURCES: ReadonlySet<string> = new Set(['mock', 'live']);

function sanitizePreferences(raw: unknown): DeploymentPreferences | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const result: DeploymentPreferences = {};
  if (typeof obj['projectDataSource'] === 'string' && VALID_DATA_SOURCES.has(obj['projectDataSource'])) {
    result.projectDataSource = obj['projectDataSource'] as ProjectDataSource;
  }
  if (typeof obj['extraMockProjects'] === 'boolean') {
    result.extraMockProjects = obj['extraMockProjects'];
  }
  return Object.keys(result).length > 0 ? result : undefined;
}

function base64UrlEncode(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(value: string): string | null {
  try {
    const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
    const padding = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4));
    const binary = atob(base64 + padding);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

/** Encodes enabled flag keys as a compact base64url JSON array. */
export function encodeFeatureVisibilityState(enabledKeys: readonly FeatureFlagKey[]): string {
  const validKeys = enabledKeys.filter((key) => FLAG_KEY_SET.has(key));
  return base64UrlEncode(JSON.stringify(validKeys));
}

/** Decodes a base64url state payload into a full flag override map. */
export function decodeFeatureVisibilityState(encoded: string): Record<FeatureFlagKey, boolean> | null {
  const json = base64UrlDecode(encoded);
  if (!json) return null;

  try {
    const parsed: unknown = JSON.parse(json);
    if (!Array.isArray(parsed)) return null;

    const enabledKeys = new Set(
      parsed.filter((key): key is FeatureFlagKey => typeof key === 'string' && FLAG_KEY_SET.has(key as FeatureFlagKey))
    );

    return FLAG_DEFS.reduce<Record<FeatureFlagKey, boolean>>(
      (acc, def) => {
        acc[def.key] = enabledKeys.has(def.key);
        return acc;
      },
      {} as Record<FeatureFlagKey, boolean>
    );
  } catch {
    return null;
  }
}

export function encodeFeatureVisibilityPreferences(preferences: DeploymentPreferences): string | null {
  const sanitized = sanitizePreferences(preferences);
  if (!sanitized || Object.keys(sanitized).length === 0) return null;
  return base64UrlEncode(JSON.stringify(sanitized));
}

export function decodeFeatureVisibilityPreferences(encoded: string): DeploymentPreferences | null {
  const json = base64UrlDecode(encoded);
  if (!json) return null;

  try {
    const parsed: unknown = JSON.parse(json);
    return sanitizePreferences(parsed) ?? null;
  } catch {
    return null;
  }
}

export function hasFeatureVisibilityUrlParams(search: string): boolean {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  return (
    params.has(FEATURE_VISIBILITY_URL_PARAMS.preset) ||
    params.has(FEATURE_VISIBILITY_URL_PARAMS.state) ||
    params.has(FEATURE_VISIBILITY_URL_PARAMS.prefs)
  );
}

function mergePreferences(base: DeploymentPreferences | undefined, stored: unknown): DeploymentPreferences | undefined {
  const sanitized = sanitizePreferences(stored);
  if (!base && !sanitized) return undefined;
  return { ...base, ...sanitized };
}

const MAY26_VISIBLE_FLAGS = new Set<FeatureFlagKey>([
  'focus',
  'homeActiveProjects',
  'homeActiveWorkPackages',
  'homeIssuesWidget',
  'homePage',
  'homeStats',
  'navbarNotifications',
  'projectCreate',
  'projectDetails',
  'projectDetailsBomTab',
  'projectDetailsDashboard',
  'projectDetailsDashboard3dModels',
  'projectDetailsDashboardStats',
  'projectDetailsDashboardWorkPackages',
  'projectDetailsEdit',
  'projectDetailsInfoPanel',
  'projectDetailsWorkPackages',
  'projectsCardEdit',
  'projectsCardPreview',
  'projectsCardView',
  'projectSettings',
  'projectSettingsDangerZone',
  'projectSettingsGeneral',
  'projectSettingsIntegrations',
  'projectSettingsKeyContacts',
  'projectSettingsLocation',
  'projectSettingsMoreDetails',
  'projectSettingsNotifications',
  'projectSettingsTags',
  'projectsFilterBar',
  'projectsPage',
  'projectsSideFilters',
  'projectsTableView',
  'projectsToolbarPanel',
  'projectWizardContacts',
  'projectWizardDecisionPage',
  'projectWizardIntegrations',
  'projectWizardLocation',
  'projectWizardTags',
  'settingsPage',
  'settingsPreferences',
  'settingsProfile',
  'settingsRoutingRules',
  'settingsShopSetup',
  'settingsShopStructure',
  'settingsCheckpointPool',
  'settingsWorkflowBuilder',
  'settingsWorkflows',
  'shopFloor',
  'shopFloorFiltersPanel',
  'shopFloorFocusView',
  'shopFloorKanban',
  'viewer3d',
  'viewerAssembliesPanel',
  'viewerBomTab',
  'viewerFiltersTab',
  'viewerModelIngestion',
  'viewerNewModelDemo',
  'viewerProjectDataPanel',
  'viewerWorkPackagesPanel',
  'workPackagesBoardView',
  'workPackagesCreate',
  'workPackagesDelete',
  'workPackagesEdit',
  'workPackagesFilterBar',
  'workPackagesFilterToolbar',
  'workPackagesPage',
  'workPackagesReleaseToShop',
  'workPackagesSettingsToolbar',
  'workPackagesTableView',
  'workPackagesToolbarPanel',
  'workshopOverview',
  'workshopOverviewBottlenecks',
  'workshopOverviewDetailPanel',
  'workshopOverviewFilters',
  'workshopOverviewKanban',
]);

const DEVELOPER_DEFAULT_VISIBLE_FLAGS = new Set<FeatureFlagKey>([
  'featureVisibilityControls',
  'focus',
  'homeActiveProjects',
  'homeActiveWorkPackages',
  'homeIssuesContent',
  'homeIssuesWidget',
  'homePage',
  'homeStats',
  'navbarNotifications',
  'projectCreate',
  'projectDetails',
  'projectDetailsBomTab',
  'projectDetailsDashboard',
  'projectDetailsDashboard3dModels',
  'projectDetailsDashboardWorkPackages',
  'projectDetailsEdit',
  'projectDetailsInfoPanel',
  'projectDetailsWorkPackages',
  'projectsCardEdit',
  'projectsCardPreview',
  'projectsCardView',
  'projectSettings',
  'projectSettingsDangerZone',
  'projectSettingsGeneral',
  'projectSettingsIntegrations',
  'projectSettingsKeyContacts',
  'projectSettingsLocation',
  'projectSettingsMoreDetails',
  'projectSettingsNotifications',
  'projectSettingsTags',
  'projectsFilterBar',
  'projectsPage',
  'projectsSettings',
  'projectsSideFilters',
  'projectsTableView',
  'projectsToolbarPanel',
  'projectWizardConnectExisting',
  'projectWizardContacts',
  'projectWizardDecisionPage',
  'projectWizardIntegrations',
  'projectWizardLocation',
  'projectWizardTags',
  'settingsDevPreferences',
  'settingsExtraMockProjects',
  'settingsNotifications',
  'settingsPage',
  'settingsPreferences',
  'settingsProfile',
  'settingsProjectDataSource',
  'settingsRoutingRules',
  'settingsSecurity',
  'settingsShopSetup',
  'settingsShopStructure',
  'settingsStandards',
  'settingsViewerMode',
  'settingsCheckpointPool',
  'settingsWorkflowBuilder',
  'settingsWorkflows',
  'viewer3d',
  'viewerAppearanceTab',
  'viewerAssembliesPanel',
  'viewerBomTab',
  'viewerFiltersTab',
  'viewerProjectDataPanel',
  'viewerSimplifiedIngestion',
  'viewerWorkPackagesPanel',
  'workPackagesBoardView',
  'workPackagesCreate',
  'workPackagesDelete',
  'workPackagesEdit',
  'workPackagesFilterBar',
  'workPackagesFilterToolbar',
  'workPackagesPage',
  'workPackagesReleaseToShop',
  'workPackagesSettingsToolbar',
  'workPackagesTableView',
  'workPackagesToolbarPanel',
  'workshopOverview',
  'workshopOverviewBottlenecks',
  'workshopOverviewDetailPanel',
  'workshopOverviewFilters',
  'workshopOverviewKanban',
]);

const INTERNAL_ALL_VISIBLE_FLAGS = new Set<FeatureFlagKey>([
  'featureVisibilityControls',
  'focus',
  'homeActiveProjects',
  'homeActiveWorkPackages',
  'homeIssuesContent',
  'homeIssuesWidget',
  'homePage',
  'homeStats',
  'navbarNotifications',
  'projectCreate',
  'projectDetails',
  'projectDetailsActivityTab',
  'projectDetailsBomTab',
  'projectDetailsCorsaViews',
  'projectDetailsDashboard',
  'projectDetailsDashboard3dModels',
  'projectDetailsDashboardWorkPackages',
  'projectDetailsEdit',
  'projectDetailsFilesTab',
  'projectDetailsInfoPanel',
  'projectDetailsWorkPackages',
  'projectsCardEdit',
  'projectsCardPreview',
  'projectsCardView',
  'projectSettings',
  'projectSettingsDangerZone',
  'projectSettingsGeneral',
  'projectSettingsIntegrations',
  'projectSettingsKeyContacts',
  'projectSettingsLocation',
  'projectSettingsMoreDetails',
  'projectSettingsNotifications',
  'projectSettingsTags',
  'projectsFilterBar',
  'projectsPage',
  'projectsSettings',
  'projectsSideFilters',
  'projectsTableView',
  'projectsToolbarPanel',
  'projectWizardConnectExisting',
  'projectWizardContacts',
  'projectWizardDecisionPage',
  'projectWizardIntegrations',
  'projectWizardLocation',
  'projectWizardTags',
  'settingsAiApi',
  'settingsAiBehavior',
  'settingsAiConfig',
  'settingsAiFeatures',
  'settingsAiTraining',
  'settingsBackupRecovery',
  'settingsCadBim',
  'settingsDevPreferences',
  'settingsExtraMockProjects',
  'settingsIntegrations',
  'settingsLicensing',
  'settingsNotifications',
  'settingsPage',
  'settingsPermissionsMatrix',
  'settingsPreferences',
  'settingsProfile',
  'settingsProjectDataSource',
  'settingsProjectSight',
  'settingsRolesPermissions',
  'settingsRoutingRules',
  'settingsSecurity',
  'settingsShopFloorMode',
  'settingsShopSetup',
  'settingsShopStructure',
  'settingsStandards',
  'settingsTags',
  'settingsTagStorybook',
  'settingsTeamMembers',
  'settingsTemplates',
  'settingsTrimbleConnect',
  'settingsUsers',
  'settingsUsersRoles',
  'settingsViewerMode',
  'settingsCheckpointPool',
  'settingsWorkflowBuilder',
  'settingsWorkflows',
  'shopFloor',
  'shopFloorFiltersPanel',
  'shopFloorFocusView',
  'shopFloorKanban',
  'viewer3d',
  'viewerAppearanceTab',
  'viewerAssembliesPanel',
  'viewerBomTab',
  'viewerFiltersTab',
  'viewerNewModelDemo',
  'viewerOutdatedModelDemo',
  'viewerProjectDataPanel',
  'viewerSimplifiedIngestion',
  'viewerWorkPackagesPanel',
  'workPackagesBoardView',
  'workPackagesCreate',
  'workPackagesDelete',
  'workPackagesEdit',
  'workPackagesFilterBar',
  'workPackagesFilterToolbar',
  'workPackagesPage',
  'workPackagesReleaseToShop',
  'workPackagesSettingsToolbar',
  'workPackagesTableView',
  'workPackagesToolbarPanel',
  'workshopOverview',
  'workshopOverviewBottlenecks',
  'workshopOverviewDetailPanel',
  'workshopOverviewFilters',
  'workshopOverviewKanban',
]);

const MAY26_SHAREOUT_COPY_VISIBLE_FLAGS = new Set<FeatureFlagKey>([
  'focus',
  'homeActiveProjects',
  'homeActiveWorkPackages',
  'homeIssuesWidget',
  'homeStats',
  'navbarNotifications',
  'projectCreate',
  'projectDetails',
  'projectDetailsBomTab',
  'projectDetailsDashboard',
  'projectDetailsDashboard3dModels',
  'projectDetailsDashboardStats',
  'projectDetailsDashboardWorkPackages',
  'projectDetailsEdit',
  'projectDetailsInfoPanel',
  'projectDetailsWorkPackages',
  'projectsCardEdit',
  'projectsCardPreview',
  'projectsCardView',
  'projectSettings',
  'projectSettingsDangerZone',
  'projectSettingsGeneral',
  'projectSettingsIntegrations',
  'projectSettingsKeyContacts',
  'projectSettingsLocation',
  'projectSettingsMoreDetails',
  'projectSettingsNotifications',
  'projectSettingsTags',
  'projectsFilterBar',
  'projectsPage',
  'projectsSideFilters',
  'projectsTableView',
  'projectsToolbarPanel',
  'projectWizardContacts',
  'projectWizardDecisionPage',
  'projectWizardIntegrations',
  'projectWizardLocation',
  'projectWizardTags',
  'settingsPage',
  'settingsPreferences',
  'settingsProfile',
  'settingsRoutingRules',
  'settingsShopSetup',
  'settingsShopStructure',
  'shopFloor',
  'shopFloorFiltersPanel',
  'shopFloorFocusView',
  'shopFloorKanban',
  'viewer3d',
  'viewerAssembliesPanel',
  'viewerBomTab',
  'viewerFiltersTab',
  'viewerModelIngestion',
  'viewerNewModelDemo',
  'viewerProjectDataPanel',
  'viewerWorkPackagesPanel',
  'workPackagesBoardView',
  'workPackagesCreate',
  'workPackagesDelete',
  'workPackagesEdit',
  'workPackagesFilterBar',
  'workPackagesFilterToolbar',
  'workPackagesPage',
  'workPackagesReleaseToShop',
  'workPackagesSettingsToolbar',
  'workPackagesTableView',
  'workPackagesToolbarPanel',
]);

const PRESETS: readonly FeatureVisibilityPreset[] = [
  {
    id: 'internal-all',
    label: 'Internal All',
    description: 'Show every feature flag for internal design and development.',
    overrides: buildPresetFlagsFromVisibleSet(INTERNAL_ALL_VISIBLE_FLAGS),
    preferences: { projectDataSource: 'mock', extraMockProjects: true },
  },
  {
    id: 'may26-shareout',
    label: 'May26 Shareout',
    description: 'Curated preset for the May 26 shareout.',
    overrides: buildPresetFlagsFromVisibleSet(MAY26_VISIBLE_FLAGS),
    preferences: { projectDataSource: 'mock', extraMockProjects: false },
  },
  {
    id: 'developer-default',
    label: 'Developer Default',
    description: 'Daily internal baseline while preserving advanced controls and WIP routing.',
    overrides: buildPresetFlagsFromVisibleSet(DEVELOPER_DEFAULT_VISIBLE_FLAGS),
    preferences: { projectDataSource: 'mock', extraMockProjects: false },
  },
  {
    id: 'may26-shareout-copy',
    label: 'may26-shareout-copy',
    description: 'Custom synced preset.',
    overrides: buildPresetFlagsFromVisibleSet(MAY26_SHAREOUT_COPY_VISIBLE_FLAGS),
  },
];

const DEFAULT_PRESET_MAP = PRESETS.reduce<Record<FeatureVisibilityPresetId, FeatureVisibilityPreset>>(
  (acc, preset) => {
    acc[preset.id] = preset;
    return acc;
  },
  {} as Record<FeatureVisibilityPresetId, FeatureVisibilityPreset>
);
const CORE_PRESET_IDS = new Set<FeatureVisibilityPresetId>(['internal-all', 'may26-shareout', 'developer-default']);

/**
 * The preset whose overrides determine internal dev-site visibility.
 * The dev site (`dev-fabui-design.mepdevelopment.net`) now renders this preset by default.
 */
export const DEV_PRESET_ID: FeatureVisibilityPresetId = 'developer-default';

/**
 * The preset whose overrides determine external visibility on stg/prod builds.
 * Change this value to switch which feature set is deployed to external users.
 */
export const PROD_PRESET_ID: FeatureVisibilityPresetId = 'may26-shareout';

/**
 * Backward-compatible alias used by existing tooling/tests.
 * New code should prefer `PROD_PRESET_ID`.
 */
export const EXTERNAL_PRESET_ID: FeatureVisibilityPresetId = PROD_PRESET_ID;
export const DEPLOYED_PRESET_ID: FeatureVisibilityPresetId = PROD_PRESET_ID;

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

/** Applies feature visibility URL params during app bootstrap. */
export function featureVisibilityUrlInitializerFactory(featureVisibility: FeatureVisibilityService): () => void {
  return () => {
    if (typeof window === 'undefined') return;
    featureVisibility.applyFromUrlParams(window.location.search);
  };
}

@Injectable({ providedIn: 'root' })
export class FeatureVisibilityService {
  private readonly environmentType = inject(FEATURE_VISIBILITY_ENV_TYPE, { optional: true }) ?? 'local';
  readonly baseMode: EnvMode = resolveEnvironmentMode(this.environmentType);
  readonly canUseLocalOverrides = this.baseMode === 'internal' || this.baseMode === 'dev-deployed';

  private readonly previewExternalMode = signal(this.loadPreviewMode());
  private readonly overrides = signal<Partial<Record<FeatureFlagKey, boolean>>>(this.loadOverrides());
  private readonly presetDefinitions = signal<ReadonlyArray<FeatureVisibilityPreset>>(this.loadPresetDefinitions());
  private readonly activePresetId = signal<FeatureVisibilityPresetId>(this.loadActivePresetId());
  private readonly deploymentPresetIds = signal<DeploymentPresetTargets>({
    dev: DEV_PRESET_ID,
    prod: PROD_PRESET_ID,
  });

  readonly isExternalMode = computed(
    () => this.baseMode === 'external' || this.baseMode === 'dev-deployed' || this.previewExternalMode()
  );
  readonly isInternalMode = computed(() => !this.isExternalMode());

  readonly isPreviewExternalMode = computed(() => this.previewExternalMode());
  readonly hasAnyOverrides = computed(() => this.previewExternalMode() || Object.keys(this.overrides()).length > 0);
  readonly presets = computed(() => this.presetDefinitions());
  readonly activePreset = computed(() => this.getPresetById(this.activePresetId()));
  readonly deploymentTargets = computed(() => this.deploymentPresetIds());
  readonly devDeploymentPreset = computed(() => this.getPresetById(this.deploymentPresetIds().dev));
  readonly prodDeploymentPreset = computed(() => this.getPresetById(this.deploymentPresetIds().prod));
  readonly activePreferences = computed<DeploymentPreferences>(() => {
    if (this.baseMode === 'dev-deployed') {
      return this.devDeploymentPreset()?.preferences ?? {};
    }
    if (this.isExternalMode()) {
      return this.prodDeploymentPreset()?.preferences ?? {};
    }
    return this.activePreset()?.preferences ?? {};
  });

  readonly isActivePresetCustomized = computed(() => {
    const preset = this.activePreset();
    if (!preset) return false;
    return FLAG_DEFS.some((def) => {
      if (def.key === 'featureVisibilityControls') return false;
      return this.resolveFlag(def.key) !== preset.overrides[def.key];
    });
  });

  private readonly flagSignals = new Map<FeatureFlagKey, Signal<boolean>>(
    FLAG_DEFS.map((def) => [def.key, computed(() => this.resolveFlag(def.key))])
  );

  readonly flags = computed<FeatureFlagViewModel[]>(() =>
    FLAG_DEFS.map((def) => {
      const visible = this.resolveFlag(def.key);
      const devPreset = this.devDeploymentPreset();
      const prodPreset = this.prodDeploymentPreset();
      const devVisible = devPreset?.overrides[def.key] ?? false;
      const prodVisible = prodPreset?.overrides[def.key] ?? false;
      const deployedVisible = this.isExternalMode() ? prodVisible : devVisible;
      return {
        ...def,
        visible,
        overridden: this.overrides()[def.key] !== undefined,
        differsFromDeployed: visible !== deployedVisible,
        differsFromDevDeployment: visible !== devVisible,
        differsFromProdDeployment: visible !== prodVisible,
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

  getActivePreference<K extends keyof DeploymentPreferences>(key: K): DeploymentPreferences[K] | undefined {
    return this.activePreferences()[key];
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
    this.activePresetId.set(DEV_PRESET_ID);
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
    this.persistPreferences(preset.preferences);
  }

  createPreset(
    id: FeatureVisibilityPresetId,
    label: string,
    description: string,
    overrides: Record<FeatureFlagKey, boolean>,
    preferences?: DeploymentPreferences
  ): void {
    if (!this.canUseLocalOverrides) return;
    if (!id.trim()) return;
    const normalizedId = id.trim();
    if (this.getPresetById(normalizedId)) return;

    const normalizedOverrides = FLAG_DEFS.reduce<Record<FeatureFlagKey, boolean>>(
      (acc, def) => {
        acc[def.key] = overrides[def.key] ?? false;
        return acc;
      },
      {} as Record<FeatureFlagKey, boolean>
    );

    this.presetDefinitions.update((definitions) => [
      ...definitions,
      {
        id: normalizedId,
        label: label.trim() || normalizedId,
        description: description.trim(),
        overrides: normalizedOverrides,
        preferences,
      },
    ]);
    this.persistPresetDefinitions();
  }

  deletePreset(presetId: FeatureVisibilityPresetId): void {
    if (!this.canUseLocalOverrides) return;
    if (CORE_PRESET_IDS.has(presetId)) return;
    if (!this.getPresetById(presetId)) return;

    this.presetDefinitions.update((definitions) => definitions.filter((preset) => preset.id !== presetId));
    if (this.activePresetId() === presetId) {
      this.applyPreset(DEV_PRESET_ID);
    }

    this.deploymentPresetIds.update((targets) => ({
      dev: targets.dev === presetId ? DEV_PRESET_ID : targets.dev,
      prod: targets.prod === presetId ? PROD_PRESET_ID : targets.prod,
    }));

    this.persistPresetDefinitions();
    this.persistActivePresetId();
  }

  updatePresetOverrides(
    presetId: FeatureVisibilityPresetId,
    overrides: Partial<Record<FeatureFlagKey, boolean>>
  ): void {
    if (!this.canUseLocalOverrides) return;
    const preset = this.getPresetById(presetId);
    if (!preset) return;

    const normalized = FLAG_DEFS.reduce<Record<FeatureFlagKey, boolean>>(
      (acc, def) => {
        acc[def.key] = overrides[def.key] ?? preset.overrides[def.key];
        return acc;
      },
      {} as Record<FeatureFlagKey, boolean>
    );

    this.presetDefinitions.update((definitions) =>
      definitions.map((existing) => (existing.id === presetId ? { ...existing, overrides: normalized } : existing))
    );
    this.persistPresetDefinitions();

    // If this is the active preset, push the normalized overrides into the live
    // overrides signal so they take effect immediately without re-activating.
    if (this.activePresetId() === presetId) {
      this.overrides.set({ ...normalized });
      this.persistOverrides();
    }
  }

  updatePresetPreferences(presetId: FeatureVisibilityPresetId, preferences: DeploymentPreferences): void {
    if (!this.canUseLocalOverrides) return;
    const preset = this.getPresetById(presetId);
    if (!preset) return;

    const merged = { ...preset.preferences, ...preferences };
    this.presetDefinitions.update((definitions) =>
      definitions.map((existing) => (existing.id === presetId ? { ...existing, preferences: merged } : existing))
    );
    this.persistPresetDefinitions();

    if (this.activePresetId() === presetId) {
      this.persistPreferences(merged);
    }
  }

  updatePresetMetadata(presetId: FeatureVisibilityPresetId, label: string, description: string): void {
    if (!this.canUseLocalOverrides) return;
    const preset = this.getPresetById(presetId);
    if (!preset) return;

    const normalizedLabel = label.trim() || preset.id;
    const normalizedDescription = description.trim();

    this.presetDefinitions.update((definitions) =>
      definitions.map((existing) =>
        existing.id === presetId
          ? { ...existing, label: normalizedLabel, description: normalizedDescription }
          : existing
      )
    );
    this.persistPresetDefinitions();
  }

  setDeploymentTarget(target: 'dev' | 'prod', presetId: FeatureVisibilityPresetId): void {
    if (!this.getPresetById(presetId)) return;
    this.deploymentPresetIds.update((current) => ({ ...current, [target]: presetId }));
  }

  clearExternalPresetOverride(): void {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(EXTERNAL_PRESET_OVERRIDE_STORAGE_KEY);
    window.localStorage.removeItem(FEATURE_OVERRIDES_STORAGE_KEY);
    this.overrides.set({});
  }

  saveCurrentStateToPreset(presetId: FeatureVisibilityPresetId): void {
    if (!this.canUseLocalOverrides) return;
    const preset = this.getPresetById(presetId);
    if (!preset) return;
    const current = this.overrides();
    const nextOverrides = FLAG_DEFS.reduce<Record<FeatureFlagKey, boolean>>(
      (acc, def) => {
        acc[def.key] = current[def.key] ?? this.resolveFlag(def.key);
        return acc;
      },
      {} as Record<FeatureFlagKey, boolean>
    );

    const currentPrefs = this.readCurrentPreferencesFromStorage();

    this.presetDefinitions.update((definitions) =>
      definitions.map((existing) =>
        existing.id === presetId ? { ...existing, overrides: nextOverrides, preferences: currentPrefs } : existing
      )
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

  generateShareableUrl(
    mode: 'preset',
    presetId: FeatureVisibilityPresetId,
    options?: FeatureVisibilityShareUrlOptions
  ): string;
  generateShareableUrl(mode: 'state', options?: FeatureVisibilityShareUrlOptions): string;
  generateShareableUrl(
    mode: 'preset' | 'state',
    presetIdOrOptions?: FeatureVisibilityPresetId | FeatureVisibilityShareUrlOptions,
    options?: FeatureVisibilityShareUrlOptions
  ): string {
    const resolvedOptions: FeatureVisibilityShareUrlOptions =
      mode === 'preset' ? (options ?? {}) : ((presetIdOrOptions as FeatureVisibilityShareUrlOptions | undefined) ?? {});

    const baseUrl = resolvedOptions.baseUrl ?? this.getDefaultShareBaseUrl();

    const params = new URLSearchParams();
    const includePreferences = resolvedOptions.includePreferences !== false;

    if (mode === 'preset') {
      const presetId = presetIdOrOptions as FeatureVisibilityPresetId;
      params.set(FEATURE_VISIBILITY_URL_PARAMS.preset, presetId);
      if (includePreferences) {
        const preset = this.getPresetById(presetId);
        const encodedPrefs = preset?.preferences ? encodeFeatureVisibilityPreferences(preset.preferences) : null;
        if (encodedPrefs) {
          params.set(FEATURE_VISIBILITY_URL_PARAMS.prefs, encodedPrefs);
        }
      }
    } else {
      const enabledKeys = FLAG_DEFS.filter((def) => this.resolveFlag(def.key)).map((def) => def.key);
      params.set(FEATURE_VISIBILITY_URL_PARAMS.state, encodeFeatureVisibilityState(enabledKeys));
      if (includePreferences) {
        const encodedPrefs = encodeFeatureVisibilityPreferences(this.activePreferences());
        if (encodedPrefs) {
          params.set(FEATURE_VISIBILITY_URL_PARAMS.prefs, encodedPrefs);
        }
      }
    }

    const query = params.toString();
    return query ? `${baseUrl}?${query}` : baseUrl;
  }

  generateShareableUrlForEnv(presetId: FeatureVisibilityPresetId, target: PresetShareTarget): string {
    const baseUrl = target === 'local' ? this.getDefaultShareBaseUrl() : `${EXTERNAL_SHARE_BASE_URLS[target]}/home`;

    if (target === 'local') {
      return this.generateShareableUrl('preset', presetId, { baseUrl });
    }

    const preset = this.getPresetById(presetId);
    if (!preset) return baseUrl;

    const enabledKeys = FLAG_DEFS.filter((def) => preset.overrides[def.key] === true).map((def) => def.key);
    const params = new URLSearchParams();
    params.set(FEATURE_VISIBILITY_URL_PARAMS.state, encodeFeatureVisibilityState(enabledKeys));

    const encodedPrefs = preset.preferences ? encodeFeatureVisibilityPreferences(preset.preferences) : null;
    if (encodedPrefs) {
      params.set(FEATURE_VISIBILITY_URL_PARAMS.prefs, encodedPrefs);
    }

    const query = params.toString();
    return query ? `${baseUrl}?${query}` : baseUrl;
  }

  applyFromUrlParams(search: string): boolean {
    if (typeof window === 'undefined') return false;
    if (!hasFeatureVisibilityUrlParams(search)) return false;

    const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);

    if (this.canUseLocalOverrides) {
      const presetId = params.get(FEATURE_VISIBILITY_URL_PARAMS.preset);
      if (presetId && this.getPresetById(presetId)) {
        this.applyPreset(presetId);
      } else {
        const stateParam = params.get(FEATURE_VISIBILITY_URL_PARAMS.state);
        if (stateParam) {
          const overrides = decodeFeatureVisibilityState(stateParam);
          if (overrides) {
            this.applyOverridesSnapshot(overrides);
          }
        }
      }

      const prefsParam = params.get(FEATURE_VISIBILITY_URL_PARAMS.prefs);
      if (prefsParam) {
        const preferences = decodeFeatureVisibilityPreferences(prefsParam);
        if (preferences) {
          this.persistPreferences(preferences);
        }
      }
    } else if (this.baseMode === 'external') {
      const presetId = params.get(FEATURE_VISIBILITY_URL_PARAMS.preset);
      if (presetId) {
        const preset = this.getPresetById(presetId);
        if (preset) {
          this.applyExternalPresetOverride(preset);
        }
      }

      const stateParam = params.get(FEATURE_VISIBILITY_URL_PARAMS.state);
      if (!presetId && stateParam) {
        const overrides = decodeFeatureVisibilityState(stateParam);
        if (overrides) {
          this.applyExternalStateOverride(overrides);
        }
      }

      const prefsParam = params.get(FEATURE_VISIBILITY_URL_PARAMS.prefs);
      if (prefsParam) {
        const preferences = decodeFeatureVisibilityPreferences(prefsParam);
        if (preferences) {
          this.persistPreferences(preferences);
        }
      }
    }

    this.stripFeatureVisibilityParamsFromUrl();
    return true;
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
    // featureVisibilityControls is always hidden on stg/prod external builds,
    // but allowed on the dev-deployed site so the team can inspect and adjust presets.
    if (key === 'featureVisibilityControls' && this.baseMode === 'external') {
      return false;
    }

    const override = this.overrides()[key];
    if (override !== undefined) return override;

    if (this.baseMode === 'dev-deployed') {
      const devPreset = this.devDeploymentPreset();
      return devPreset?.overrides[key] ?? false;
    }

    if (this.isExternalMode()) {
      const externalPreset = this.prodDeploymentPreset();
      return externalPreset?.overrides[key] ?? false;
    }

    const internalPreset = this.activePreset() ?? this.getPresetById(DEV_PRESET_ID);
    return internalPreset?.overrides[key] ?? true;
  }

  private loadPreviewMode(): boolean {
    if (!this.canUseLocalOverrides || typeof window === 'undefined') return false;
    return window.localStorage.getItem(PREVIEW_MODE_STORAGE_KEY) === 'true';
  }

  private loadOverrides(): Partial<Record<FeatureFlagKey, boolean>> {
    if (typeof window === 'undefined') return {};

    if (!this.canUseLocalOverrides) {
      const externalPresetId = window.localStorage.getItem(EXTERNAL_PRESET_OVERRIDE_STORAGE_KEY);
      const rawOverrides = window.localStorage.getItem(FEATURE_OVERRIDES_STORAGE_KEY);
      if (!externalPresetId && !rawOverrides) return {};
    }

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
      const mergedCore = PRESETS.map((preset) => {
        const stored = parsedById.get(preset.id);
        if (!stored?.overrides || typeof stored.overrides !== 'object') {
          return preset;
        }
        const overrides = FLAG_DEFS.reduce<Record<FeatureFlagKey, boolean>>(
          (acc, def) => {
            const value = (stored.overrides as Record<string, unknown>)[def.key];
            acc[def.key] = typeof value === 'boolean' ? value : preset.overrides[def.key];
            return acc;
          },
          {} as Record<FeatureFlagKey, boolean>
        );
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
          preferences: mergePreferences(preset.preferences, stored.preferences),
        };
      });

      const customPresets = parsed
        .filter(
          (item): item is Partial<FeatureVisibilityPreset> & { id: string } =>
            !!item?.id && !CORE_PRESET_IDS.has(item.id)
        )
        .filter((item) => item.overrides && typeof item.overrides === 'object')
        .map((item) => {
          const overrides = FLAG_DEFS.reduce<Record<FeatureFlagKey, boolean>>(
            (acc, def) => {
              const value = (item.overrides as Record<string, unknown>)[def.key];
              acc[def.key] = typeof value === 'boolean' ? value : false;
              return acc;
            },
            {} as Record<FeatureFlagKey, boolean>
          );
          return {
            id: item.id,
            label: typeof item.label === 'string' ? item.label : item.id,
            description: typeof item.description === 'string' ? item.description : '',
            overrides,
            preferences: sanitizePreferences(item.preferences),
          } satisfies FeatureVisibilityPreset;
        });

      // Deduplicate: last occurrence wins (guards against previously polluted storage).
      const seen = new Set<string>();
      const all = [...mergedCore, ...customPresets];
      const deduped = all.filter((p) => {
        if (seen.has(p.id)) return false;
        seen.add(p.id);
        return true;
      });
      return deduped;
    } catch {
      return PRESETS;
    }
  }

  private persistPresetDefinitions(): void {
    if (!this.canUseLocalOverrides || typeof window === 'undefined') return;
    window.localStorage.setItem(PRESET_DEFINITIONS_STORAGE_KEY, JSON.stringify(this.presetDefinitions()));
  }

  private loadActivePresetId(): FeatureVisibilityPresetId {
    if (!this.canUseLocalOverrides || typeof window === 'undefined') return DEV_PRESET_ID;
    const stored = window.localStorage.getItem(ACTIVE_PRESET_STORAGE_KEY);
    if (!stored) return DEV_PRESET_ID;
    return this.getPresetById(stored as FeatureVisibilityPresetId)
      ? (stored as FeatureVisibilityPresetId)
      : DEV_PRESET_ID;
  }

  private persistActivePresetId(): void {
    if (!this.canUseLocalOverrides || typeof window === 'undefined') return;
    const presetId = this.activePresetId();
    window.localStorage.setItem(ACTIVE_PRESET_STORAGE_KEY, presetId);
  }

  private readCurrentPreferencesFromStorage(): DeploymentPreferences {
    if (typeof window === 'undefined') return {};
    const mockMode = window.localStorage.getItem(STORAGE_KEYS.mockDataMode);
    const extraMock = window.localStorage.getItem(STORAGE_KEYS.extraMockProjects);
    return {
      projectDataSource: mockMode === 'false' ? 'live' : 'mock',
      extraMockProjects: extraMock === 'true',
    };
  }

  private persistPreferences(prefs?: DeploymentPreferences): void {
    if (typeof window === 'undefined') return;
    if (!prefs) return;
    if (prefs.projectDataSource !== undefined) {
      window.localStorage.setItem(STORAGE_KEYS.mockDataMode, String(prefs.projectDataSource === 'mock'));
    }
    if (prefs.extraMockProjects !== undefined) {
      window.localStorage.setItem(STORAGE_KEYS.extraMockProjects, String(prefs.extraMockProjects));
    }
  }

  private getPresetById(presetId: FeatureVisibilityPresetId | null | undefined): FeatureVisibilityPreset | null {
    if (!presetId) return null;
    return this.presetDefinitions().find((preset) => preset.id === presetId) ?? null;
  }

  private getDefaultShareBaseUrl(): string {
    if (typeof window === 'undefined') return '/';
    return `${window.location.origin}${window.location.pathname}`;
  }

  private applyExternalPresetOverride(preset: FeatureVisibilityPreset): void {
    if (typeof window === 'undefined') return;
    this.overrides.set({ ...preset.overrides });
    window.localStorage.setItem(EXTERNAL_PRESET_OVERRIDE_STORAGE_KEY, preset.id);
    window.localStorage.setItem(FEATURE_OVERRIDES_STORAGE_KEY, JSON.stringify(preset.overrides));
    if (preset.preferences) {
      this.persistPreferences(preset.preferences);
    }
  }

  private applyExternalStateOverride(overrides: Record<FeatureFlagKey, boolean>): void {
    if (typeof window === 'undefined') return;
    this.overrides.set({ ...overrides });
    window.localStorage.removeItem(EXTERNAL_PRESET_OVERRIDE_STORAGE_KEY);
    window.localStorage.setItem(FEATURE_OVERRIDES_STORAGE_KEY, JSON.stringify(overrides));
  }

  private applyOverridesSnapshot(overrides: Record<FeatureFlagKey, boolean>): void {
    if (!this.canUseLocalOverrides) return;
    this.previewExternalMode.set(false);
    this.overrides.set({ ...overrides });
    this.persistPreviewMode();
    this.persistOverrides();
  }

  private stripFeatureVisibilityParamsFromUrl(): void {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.delete(FEATURE_VISIBILITY_URL_PARAMS.preset);
    url.searchParams.delete(FEATURE_VISIBILITY_URL_PARAMS.state);
    url.searchParams.delete(FEATURE_VISIBILITY_URL_PARAMS.prefs);
    const nextUrl = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState({}, '', nextUrl);
  }
}
