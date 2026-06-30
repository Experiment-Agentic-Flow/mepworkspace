import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  ModusWcButtonComponent,
  ModusWcTextInputComponent,
  ModusWcSelectComponent,
  ModusWcCheckboxComponent,
  ModusWcSwitchComponent,
  ModusWcTextareaComponent,
  ModusWcBadgeComponent,
  ModusWcIconComponent,
  ModusWcChipComponent,
  ModusWcRadioComponent,
  ModusWcInputLabelComponent,
  ModusWcNumberInputComponent,
  ModusWcTooltipComponent,
  ModusWcModalComponent,
  ModusWcDropdownMenuComponent,
  ModusWcMenuItemComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  ModalComponent,
  UsageCountBadgeComponent,
  LabelBadgeComponent,
  CountBadgeComponent,
  MiniSidenavComponent,
  type NavItem,
  MOBILE_BREAKPOINT,
} from '@hcworkspace/fabui-design/shared/feature';
import { SettingsShopStructureComponent } from './settings-shop-structure.component';
import { SettingsRoutingRulesComponent } from './settings-routing-rules.component';
import { SettingsTeamMembersComponent } from './settings-team-members.component';
import { SettingsTagsComponent } from './settings-tags.component';
import { SettingsTagStorybookComponent } from './settings-tag-storybook.component';
import { SettingsTemplatesComponent } from './settings-templates.component';
import { SettingsWorkflowsComponent } from './settings-workflows.component';
import {
  FeatureFlagViewModel,
  FeatureFlagKey,
  FeatureVisibilityService,
  FeatureVisibilityPreset,
  DeploymentPreferences,
  ThemeService,
  ThemePreference,
  STORAGE_KEYS,
  extractModusValue,
  PresetShareTarget,
} from '@hcworkspace/fabui-design/shared/util';
import { DataAccessFacade } from '@hcworkspace/fabui-design/shared/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { ShopStructureService } from '@hcworkspace/fabui-design/work-packages/data-access';

type SettingsSection =
  | 'profile'
  | 'preferences'
  | 'notifications'
  | 'security'
  | 'shop-structure'
  | 'routing-rules'
  | 'team-members'
  | 'workflows'
  | 'users'
  | 'roles-permissions'
  | 'permissions-matrix'
  | 'licensing'
  | 'tags'
  | 'tag-storybook'
  | 'templates'
  | 'cad-bim'
  | 'trimble-connect'
  | 'projectsight'
  | 'ai-features'
  | 'ai-behavior'
  | 'ai-training'
  | 'ai-api'
  | 'feature-visibility'
  | 'advanced'
  | 'backup-recovery';

// NavItem interface is now imported from SettingsLayoutComponent

// Shop Structure Interfaces
interface Workshop {
  id: string;
  name: string;
  code: string;
  status: 'planning' | 'active' | 'maintenance' | 'inactive';
  location?: string;
  departmentCount?: number;
}

interface WorkshopNode {
  workshop: Workshop;
  departments: DepartmentNode[];
  isExpanded: boolean;
  isEditing?: boolean;
  isNew?: boolean;
}

interface Department {
  id: string;
  workshopId: string;
  name: string;
  code: string;
  color: string; // Hex color for department tag
  status: 'active' | 'maintenance' | 'inactive';
  stationCount?: number;
}

interface DepartmentNode {
  department: Department;
  stations: StationNode[];
  isExpanded: boolean;
  isEditing?: boolean;
  isNew?: boolean;
}

interface Station {
  id: string;
  departmentId: string;
  workshopId: string;
  name: string;
  code: string;
  status: 'operational' | 'maintenance' | 'down';
  currentUtilization?: number;
  equipmentCount?: number;
}

interface StationNode {
  station: Station;
  isExpanded: boolean;
  isEditing?: boolean;
  isNew?: boolean;
}

// Team Member Interfaces
enum TeamMemberRole {
  Operator = 'Operator',
  Supervisor = 'Supervisor',
  QAInspector = 'QA Inspector',
  QualityControl = 'Quality Control',
  Technician = 'Technician',
  Engineer = 'Engineer',
  Manager = 'Manager',
  Maintenance = 'Maintenance',
  Lead = 'Lead',
}

enum TeamMemberStatus {
  Active = 'Active',
  OnLeave = 'On Leave',
  Inactive = 'Inactive',
  Training = 'Training',
}

interface Certification {
  id: string;
  name: string;
  issuer: string;
  issueDate: Date;
  expiryDate?: Date;
  status: 'valid' | 'expired' | 'expiring';
}

interface Skill {
  id: string;
  name: string;
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
}

interface TeamMember {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  photoUrl?: string;
  role: TeamMemberRole;
  status: TeamMemberStatus;
  workshopIds: string[];
  primaryWorkshopId: string;
  currentDepartmentId?: string;
  currentStationId?: string;
  skills: Skill[];
  certifications: Certification[];
  availability: {
    isAvailable: boolean;
    availableFrom?: Date;
    unavailableReason?: string;
  };
  hireDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// User Management Interfaces
interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  licenseType: 'Office/Manager' | 'Shop' | 'Field';
  status: 'active' | 'pending' | 'inactive';
  lastActive: Date;
  department?: string;
}

interface Role {
  id: string;
  name: string;
  description: string;
  userCount: number;
  permissions: string[];
}

interface LicenseType {
  id: string;
  name: string;
  description: string;
  features: string[];
  assigned: number;
  total: number;
}

enum PermissionCategory {
  Projects = 'Projects',
  Workshop = 'Workshop',
  Reports = 'Reports',
  Users = 'Users',
  Settings = 'Settings',
}

interface Permission {
  id: string;
  name: string;
  description: string;
  category: PermissionCategory;
}

interface PermissionMatrix {
  roleId: string;
  roleName: string;
  permissions: {
    [key: string]: boolean; // permissionId: hasPermission
  };
}

interface FeatureVisibilityVariantGroupDefinition {
  label: string;
  description?: string;
  keys: FeatureFlagKey[];
}

interface FeatureVisibilityGroupSectionDefinition {
  label: string;
  keys: FeatureFlagKey[];
}

interface FeatureVisibilityGroupDefinition {
  id: string;
  label: string;
  description?: string;
  isScenarios?: boolean;
  keys: FeatureFlagKey[];
  variantGroups?: FeatureVisibilityVariantGroupDefinition[];
  sections?: FeatureVisibilityGroupSectionDefinition[];
}

interface FeatureVisibilityVariantGroup {
  label: string;
  description?: string;
  flags: FeatureFlagViewModel[];
}

interface FeatureVisibilitySection {
  label: string;
  flags: FeatureFlagViewModel[];
}

interface FeatureVisibilityGroup {
  id: string;
  label: string;
  description?: string;
  isScenarios: boolean;
  flags: FeatureFlagViewModel[];
  variantGroups: FeatureVisibilityVariantGroup[];
  sections: FeatureVisibilitySection[];
  totalCount: number;
}

const FEATURE_VISIBILITY_GROUPS: FeatureVisibilityGroupDefinition[] = [
  {
    id: 'home-layout',
    label: 'Home + Layout',
    keys: ['homePage', 'homeStats', 'homeActiveProjects', 'homeActiveWorkPackages', 'homeIssuesWidget', 'homeIssuesContent', 'navbarNotifications'],
  },
  {
    id: 'projects',
    label: 'Projects',
    keys: [
      'projectsPage',
      'projectsToolbarPanel',
      'projectsSideFilters',
      'projectsSettings',
      'projectsFilterBar',
      'projectsCardView',
      'projectsTableView',
      'projectsCardEdit',
      'projectsCardPreview',
      'projectDetails',
      'projectDetailsDashboard',
      'projectDetailsDashboardStatusBanner',
      'projectDetailsDashboardStats',
      'projectDetailsDashboardWorkPackages',
      'projectDetailsDashboard3dModels',
      'projectDetailsCorsaViews',
      'projectDetailsFilesTab',
      'projectDetailsWorkPackages',
      'projectDetailsBomTab',
      'projectDetailsActivityTab',
      'projectDetailsInfoPanel',
      'projectDetailsEdit',
      'projectSettingsIntegrations',
    ],
  },
  {
    id: 'project-wizard',
    label: 'Project Wizard',
    keys: ['projectCreate', 'projectWizardDecisionPage', 'projectWizardConnectExisting', 'projectWizardIntegrations', 'projectWizardTags', 'projectWizardLocation', 'projectWizardContacts'],
  },
  {
    id: 'project-settings',
    label: 'Project Settings',
    keys: [
      'projectSettings',
      'projectSettingsGeneral',
      'projectSettingsLocation',
      'projectSettingsKeyContacts',
      'projectSettingsTags',
      'projectSettingsMoreDetails',
      'projectSettingsNotifications',
      'projectSettingsDangerZone',
    ],
  },
  {
    id: 'work-packages',
    label: 'Work Packages',
    keys: [
      'workPackagesPage',
      'workPackagesToolbarPanel',
      'workPackagesCreate',
      'workPackagesFilterToolbar',
      'workPackagesSettingsToolbar',
      'workPackagesFilterBar',
      'workPackagesTableView',
      'workPackagesBoardView',
      'workPackagesReleaseToShop',
      'workPackagesEdit',
      'workPackagesDelete',
    ],
  },
  {
    id: 'viewer-3d',
    label: 'Viewer 3D',
    keys: [
      'viewer3d',
      'viewerAssembliesPanel',
      'viewerWorkPackagesPanel',
      'viewerProjectDataPanel',
      'viewerBomTab',
      'viewerFiltersTab',
      'viewerAppearanceTab',
    ],
    variantGroups: [
      {
        label: 'Ingestion Mode',
        description: 'At most one ingestion mode can be active at a time. Enabling one disables the other.',
        keys: ['viewerModelIngestion', 'viewerSimplifiedIngestion'],
      },
    ],
  },
  {
    id: 'shop-floor',
    label: 'Shop Floor',
    keys: ['shopFloor', 'shopFloorKanban', 'shopFloorFocusView', 'shopFloorFiltersPanel'],
  },
  {
    id: 'settings',
    label: 'Settings',
    keys: [],
    sections: [
      {
        label: 'General',
        keys: [
          'settingsPage',
          'settingsProfile',
          'settingsPreferences',
          'settingsDevPreferences',
          'settingsProjectDataSource',
          'settingsExtraMockProjects',
          'settingsViewerMode',
          'settingsShopFloorMode',
          'settingsNotifications',
          'settingsSecurity',
        ],
      },
      {
        label: 'Shop Setup',
        keys: [
          'settingsShopSetup',
          'settingsShopStructure',
          'settingsRoutingRules',
          'settingsTeamMembers',
          'settingsWorkflows',
          'settingsCheckpointPool',
          'settingsWorkflowBuilder',
        ],
      },
      {
        label: 'Users & Roles',
        keys: [
          'settingsUsersRoles',
          'settingsUsers',
          'settingsRolesPermissions',
          'settingsPermissionsMatrix',
          'settingsLicensing',
        ],
      },
      {
        label: 'Standards',
        keys: [
          'settingsStandards',
          'settingsTags',
          'settingsTagStorybook',
          'settingsTemplates',
        ],
      },
      {
        label: 'System Integrations',
        keys: [
          'settingsIntegrations',
          'settingsCadBim',
          'settingsTrimbleConnect',
          'settingsProjectSight',
        ],
      },
      {
        label: 'AI Configuration',
        keys: [
          'settingsAiConfig',
          'settingsAiFeatures',
          'settingsAiBehavior',
          'settingsAiTraining',
          'settingsAiApi',
        ],
      },
      {
        label: 'Advanced',
        keys: [
          'featureVisibilityControls',
          'settingsBackupRecovery',
        ],
      },
    ],
  },
  {
    id: 'workshop-overview',
    label: 'Workshop Overview',
    keys: ['workshopOverview', 'workshopOverviewFilters', 'workshopOverviewBottlenecks', 'workshopOverviewDetailPanel'],
  },
  {
    id: 'standalone-routes',
    label: 'Standalone Routes',
    keys: ['focus', 'uiComponentsDemo'],
  },
  {
    id: 'scenarios',
    label: 'Scenarios',
    description: 'Demo hooks that simulate product states for previewing features before they are fully implemented. Can be included in deployment presets for stakeholder demos.',
    isScenarios: true,
    keys: ['viewerNewModelDemo', 'viewerOutdatedModelDemo'],
  },
];

const DEFAULT_COLLAPSED_VISIBILITY_GROUP_IDS = new Set(FEATURE_VISIBILITY_GROUPS.map((group) => group.id));

@Component({
  selector: 'fabui-settings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ModusWcButtonComponent,
    ModusWcSwitchComponent,
    ModusWcSelectComponent,
    ModusWcTextInputComponent,
    ModusWcBadgeComponent,
    ModusWcCheckboxComponent,
    ModusWcTextareaComponent,
    ModusWcChipComponent,
    ModusWcIconComponent,
    ModusWcRadioComponent,
    ModusWcInputLabelComponent,
    ModusWcTooltipComponent,
    ModalComponent,
    UsageCountBadgeComponent,
    LabelBadgeComponent,
    CountBadgeComponent,
    MiniSidenavComponent,
    ModusWcNumberInputComponent,
    ModusWcModalComponent,
    ModusWcDropdownMenuComponent,
    ModusWcMenuItemComponent,
    SettingsShopStructureComponent,
    SettingsRoutingRulesComponent,
    SettingsTeamMembersComponent,
    SettingsTagsComponent,
    SettingsTemplatesComponent,
    SettingsTagStorybookComponent,
    SettingsWorkflowsComponent,
  ],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent implements OnInit, OnDestroy {
  // Inject services
  private themeService = inject(ThemeService);
  private destroyRef = inject(DestroyRef);
  private router = inject(Router);
  private dataAccessFacade = inject(DataAccessFacade);
  private toastService = inject(MepToastService);
  private shopStructure = inject(ShopStructureService);
  private featureVisibilityService = inject(FeatureVisibilityService);

  // Mobile viewport detection (for full-width buttons on mobile)
  isMobileViewport = signal<boolean>(false);
  private mediaQuery: MediaQueryList | null = null;
  private mediaQueryHandler: ((e: MediaQueryListEvent) => void) | null = null;

  constructor() {
    // Initialize theme from service
    this.theme.set(this.themeService.getThemePreference());

    // Mirror `DataAccessFacade.mockDataMode` — the facade is the source of truth (loads from
    // localStorage on first inject). Do not call `setMockDataMode` here; that would duplicate
    // writes and can race the facade constructor.
    this.useMockData.set(this.dataAccessFacade.mockDataMode());
    this.useExtraMockProjects.set(this.dataAccessFacade.extraMockProjectsMode());

    // Initialize viewer mode: preset preference > localStorage > default
    const presetViewerMode = this.featureVisibilityService.getActivePreference('viewerMode');
    if (presetViewerMode !== undefined) {
      this.useIframeViewer.set(presetViewerMode === 'iframe');
    } else {
      const savedViewerMode = localStorage.getItem(STORAGE_KEYS.viewerMode);
      this.useIframeViewer.set(savedViewerMode === 'iframe');
    }

  }

  ngOnInit(): void {
    this.initMobileDetection();
  }

  ngOnDestroy(): void {
    if (this.mediaQuery && this.mediaQueryHandler) {
      this.mediaQuery.removeEventListener('change', this.mediaQueryHandler);
      this.mediaQuery = null;
      this.mediaQueryHandler = null;
    }
  }

  private initMobileDetection(): void {
    if (typeof window === 'undefined') return;
    this.mediaQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
    this.isMobileViewport.set(this.mediaQuery.matches);
    this.mediaQueryHandler = (e: MediaQueryListEvent) => this.isMobileViewport.set(e.matches);
    this.mediaQuery.addEventListener('change', this.mediaQueryHandler);
  }

  // Expose enums to template
  PermissionCategory = PermissionCategory;

  // Navigation state
  activeSection = signal<SettingsSection>('profile');

  setActiveSection(sectionId: SettingsSection): void {
    const hiddenSectionByFlag: Partial<Record<SettingsSection, boolean>> = {
      profile: !this.showSettingsProfile(),
      preferences: !this.showSettingsPreferences(),
      notifications: !this.showSettingsNotifications(),
      security: !this.showSettingsSecurity(),
      'shop-structure': !this.showSettingsShopSetup() || !this.showSettingsShopStructure(),
      'routing-rules': !this.showSettingsShopSetup() || !this.showSettingsRoutingRules(),
      'team-members': !this.showSettingsShopSetup() || !this.showSettingsTeamMembers(),
      workflows: !this.showSettingsShopSetup() || !this.showSettingsWorkflows(),
      users: !this.showSettingsUsersRoles() || !this.showSettingsUsers(),
      'roles-permissions': !this.showSettingsUsersRoles() || !this.showSettingsRolesPermissions(),
      'permissions-matrix': !this.showSettingsUsersRoles() || !this.showSettingsPermissionsMatrix(),
      licensing: !this.showSettingsUsersRoles() || !this.showSettingsLicensing(),
      tags: !this.showSettingsStandards() || !this.showSettingsTags(),
      templates: !this.showSettingsStandards() || !this.showSettingsTemplates(),
      'tag-storybook': !this.showSettingsStandards() || !this.showSettingsTags() || !this.showSettingsTagStorybook(),
      'cad-bim': !this.showSettingsIntegrations() || !this.showSettingsCadBim(),
      'trimble-connect': !this.showSettingsIntegrations() || !this.showSettingsTrimbleConnect(),
      projectsight: !this.showSettingsIntegrations() || !this.showSettingsProjectSight(),
      'ai-features': !this.showSettingsAiConfig() || !this.showSettingsAiFeatures(),
      'ai-behavior': !this.showSettingsAiConfig() || !this.showSettingsAiBehavior(),
      'ai-training': !this.showSettingsAiConfig() || !this.showSettingsAiTraining(),
      'ai-api': !this.showSettingsAiConfig() || !this.showSettingsAiApi(),
      'feature-visibility': !this.showFeatureVisibilityControls(),
      'backup-recovery': !this.showSettingsBackupRecovery(),
    };
    if (hiddenSectionByFlag[sectionId]) {
      this.activeSection.set('profile');
      return;
    }
    this.activeSection.set(sectionId);
  }

  // Navigation items (converted to NavItem format)
  readonly showFeatureVisibilityControls = this.featureVisibilityService.isVisible('featureVisibilityControls');
  readonly showSettingsShopSetup = this.featureVisibilityService.isVisible('settingsShopSetup');
  readonly showSettingsUsersRoles = this.featureVisibilityService.isVisible('settingsUsersRoles');
  readonly showSettingsAiConfig = this.featureVisibilityService.isVisible('settingsAiConfig');
  readonly showSettingsIntegrations = this.featureVisibilityService.isVisible('settingsIntegrations');
  readonly showSettingsStandards = this.featureVisibilityService.isVisible('settingsStandards');
  readonly showSettingsTags = this.featureVisibilityService.isVisible('settingsTags');
  readonly showSettingsTemplates = this.featureVisibilityService.isVisible('settingsTemplates');
  readonly showSettingsTagStorybook = this.featureVisibilityService.isVisible('settingsTagStorybook');
  readonly showSettingsDevPreferences = this.featureVisibilityService.isVisible('settingsDevPreferences');
  readonly showSettingsProjectDataSource = this.featureVisibilityService.isVisible('settingsProjectDataSource');
  readonly showSettingsExtraMockProjects = this.featureVisibilityService.isVisible('settingsExtraMockProjects');
  readonly showSettingsViewerMode = this.featureVisibilityService.isVisible('settingsViewerMode');
  readonly showSettingsShopFloorMode = this.featureVisibilityService.isVisible('settingsShopFloorMode');
  readonly showSettingsProfile = this.featureVisibilityService.isVisible('settingsProfile');
  readonly showSettingsPreferences = this.featureVisibilityService.isVisible('settingsPreferences');
  readonly showSettingsNotifications = this.featureVisibilityService.isVisible('settingsNotifications');
  readonly showSettingsSecurity = this.featureVisibilityService.isVisible('settingsSecurity');
  readonly showSettingsShopStructure = this.featureVisibilityService.isVisible('settingsShopStructure');
  readonly showSettingsRoutingRules = this.featureVisibilityService.isVisible('settingsRoutingRules');
  readonly showSettingsTeamMembers = this.featureVisibilityService.isVisible('settingsTeamMembers');
  readonly showSettingsWorkflows = this.featureVisibilityService.isVisible('settingsWorkflows');
  readonly showSettingsUsers = this.featureVisibilityService.isVisible('settingsUsers');
  readonly showSettingsRolesPermissions = this.featureVisibilityService.isVisible('settingsRolesPermissions');
  readonly showSettingsPermissionsMatrix = this.featureVisibilityService.isVisible('settingsPermissionsMatrix');
  readonly showSettingsLicensing = this.featureVisibilityService.isVisible('settingsLicensing');
  readonly showSettingsCadBim = this.featureVisibilityService.isVisible('settingsCadBim');
  readonly showSettingsTrimbleConnect = this.featureVisibilityService.isVisible('settingsTrimbleConnect');
  readonly showSettingsProjectSight = this.featureVisibilityService.isVisible('settingsProjectSight');
  readonly showSettingsAiFeatures = this.featureVisibilityService.isVisible('settingsAiFeatures');
  readonly showSettingsAiBehavior = this.featureVisibilityService.isVisible('settingsAiBehavior');
  readonly showSettingsAiTraining = this.featureVisibilityService.isVisible('settingsAiTraining');
  readonly showSettingsAiApi = this.featureVisibilityService.isVisible('settingsAiApi');
  readonly showSettingsBackupRecovery = this.featureVisibilityService.isVisible('settingsBackupRecovery');
  readonly showProjectsPage = this.featureVisibilityService.isVisible('projectsPage');
  readonly showViewer3d = this.featureVisibilityService.isVisible('viewer3d');
  readonly showShopFloor = this.featureVisibilityService.isVisible('shopFloor');
  readonly navItems = computed<NavItem[]>(() => [
    ...((this.showSettingsProfile() || this.showSettingsPreferences() || this.showSettingsNotifications() || this.showSettingsSecurity())
      ? [{
          id: 'general',
          label: 'General',
          icon: 'settings',
          children: [
            ...(this.showSettingsProfile() ? [{ id: 'profile', label: 'Profile', icon: '' }] : []),
            ...(this.showSettingsPreferences() ? [{ id: 'preferences', label: 'Preferences', icon: '' }] : []),
            ...(this.showSettingsNotifications() ? [{ id: 'notifications', label: 'Notifications', icon: '' }] : []),
            ...(this.showSettingsSecurity() ? [{ id: 'security', label: 'Security', icon: '' }] : []),
          ],
        }]
      : []),
    ...(this.showSettingsShopSetup()
      ? [{
          id: 'shop-setup',
          label: 'Shop Setup',
          icon: 'factory',
          children: [
            ...(this.showSettingsShopStructure() ? [{ id: 'shop-structure', label: 'Shop Structure', icon: '' }] : []),
            ...(this.showSettingsRoutingRules() ? [{ id: 'routing-rules', label: 'Routing Rules', icon: '' }] : []),
            ...(this.showSettingsTeamMembers() ? [{ id: 'team-members', label: 'Team Members', icon: '' }] : []),
            ...(this.showSettingsWorkflows() ? [{ id: 'workflows', label: 'Workflows', icon: '' }] : []),
          ],
        }]
      : []),
    ...(this.showSettingsUsersRoles()
      ? [{
          id: 'users-roles',
          label: 'Users & Roles',
          icon: 'person_account',
          children: [
            ...(this.showSettingsUsers() ? [{ id: 'users', label: 'Users', icon: '' }] : []),
            ...(this.showSettingsRolesPermissions() ? [{ id: 'roles-permissions', label: 'Roles & Permissions', icon: '' }] : []),
            ...(this.showSettingsPermissionsMatrix() ? [{ id: 'permissions-matrix', label: 'Permissions Matrix', icon: '' }] : []),
            ...(this.showSettingsLicensing() ? [{ id: 'licensing', label: 'Licensing', icon: '' }] : []),
          ],
        }]
      : []),
    ...(this.showSettingsStandards()
      ? [{
          id: 'standards',
          label: 'Standards',
          icon: 'flag',
          children: [
            ...(this.showSettingsTags() ? [{ id: 'tags', label: 'Tags', icon: '' }] : []),
            ...(this.showSettingsTags() && this.showSettingsTagStorybook() ? [{ id: 'tag-storybook', label: '🎨 Tag Storybook', icon: '' }] : []),
            ...(this.showSettingsTemplates() ? [{ id: 'templates', label: 'Templates', icon: '' }] : []),
          ],
        }]
      : []),
    ...(this.showSettingsIntegrations()
      ? [{
          id: 'integrations',
          label: 'System Integrations',
          icon: 'map_markers',
          children: [
            ...(this.showSettingsCadBim() ? [{ id: 'cad-bim', label: 'CAD/BIM Integration', icon: '' }] : []),
            ...(this.showSettingsTrimbleConnect() ? [{ id: 'trimble-connect', label: 'Trimble Connect', icon: '' }] : []),
            ...(this.showSettingsProjectSight() ? [{ id: 'projectsight', label: 'ProjectSight', icon: '' }] : []),
          ],
        }]
      : []),
    ...(this.showSettingsAiConfig()
      ? [{
          id: 'ai-config',
          label: 'AI Configuration',
          icon: 'ai_stars',
          children: [
            ...(this.showSettingsAiFeatures() ? [{ id: 'ai-features', label: 'AI Features', icon: '' }] : []),
            ...(this.showSettingsAiBehavior() ? [{ id: 'ai-behavior', label: 'Behavior', icon: '' }] : []),
            ...(this.showSettingsAiTraining() ? [{ id: 'ai-training', label: 'Training Data', icon: '' }] : []),
            ...(this.showSettingsAiApi() ? [{ id: 'ai-api', label: 'API Settings', icon: '' }] : []),
          ],
        }]
      : []),
    ...((this.showFeatureVisibilityControls() || this.showSettingsBackupRecovery())
      ? [{
          id: 'advanced',
          label: 'Advanced',
          icon: 'tune',
          children: [
            ...(this.showFeatureVisibilityControls() ? [{ id: 'feature-visibility', label: 'Feature Visibility', icon: '' }] : []),
            ...(this.showSettingsBackupRecovery() ? [{ id: 'backup-recovery', label: 'Backup & Recovery', icon: '' }] : []),
          ],
        }]
      : []),
  ]);
  readonly collapsedVisibilityGroups = signal<Set<string>>(new Set(DEFAULT_COLLAPSED_VISIBILITY_GROUP_IDS));
  readonly featureVisibilityFlags = computed(() => this.featureVisibilityService.flags());
  readonly featureVisibilityGroups = computed<FeatureVisibilityGroup[]>(() => {
    const flags = this.featureVisibilityFlags();
    const byKey = new Map(flags.map((flag) => [flag.key, flag]));
    const grouped = FEATURE_VISIBILITY_GROUPS.map((group) => {
      const directFlags = group.keys.map((key) => byKey.get(key)).filter((flag): flag is FeatureFlagViewModel => !!flag);
      const variantGroups = (group.variantGroups ?? []).map((vg) => ({
        label: vg.label,
        description: vg.description,
        flags: vg.keys.map((key) => byKey.get(key)).filter((flag): flag is FeatureFlagViewModel => !!flag),
      })).filter((vg) => vg.flags.length > 0);
      const sections = (group.sections ?? []).map((s) => ({
        label: s.label,
        flags: s.keys.map((key) => byKey.get(key)).filter((flag): flag is FeatureFlagViewModel => !!flag),
      })).filter((s) => s.flags.length > 0);
      const totalCount = directFlags.length + variantGroups.length + sections.reduce((sum, s) => sum + s.flags.length, 0);
      return {
        id: group.id,
        label: group.label,
        description: group.description,
        isScenarios: group.isScenarios ?? false,
        flags: directFlags,
        variantGroups,
        sections,
        totalCount,
      };
    }).filter((group) => group.totalCount > 0);

    const groupedKeys = new Set([
      ...grouped.flatMap((group) => group.flags.map((flag) => flag.key)),
      ...grouped.flatMap((group) => group.variantGroups.flatMap((vg) => vg.flags.map((flag) => flag.key))),
      ...grouped.flatMap((group) => group.sections.flatMap((s) => s.flags.map((flag) => flag.key))),
    ]);
    const ungrouped = flags.filter((flag) => !groupedKeys.has(flag.key));
    if (ungrouped.length > 0) {
      grouped.push({
        id: 'other',
        label: 'Other',
        description: undefined,
        isScenarios: false,
        flags: ungrouped,
        variantGroups: [],
        sections: [],
        totalCount: ungrouped.length,
      });
    }

    return grouped;
  });
  readonly featureVisibilityModeLabel = computed(() => (this.featureVisibilityService.isExternalMode() ? 'External' : 'Internal'));
  readonly featureVisibilityPresets = this.featureVisibilityService.presets;
  readonly activeFeatureVisibilityPreset = this.featureVisibilityService.activePreset;
  readonly deploymentTargets = this.featureVisibilityService.deploymentTargets;
  readonly devDeploymentPreset = this.featureVisibilityService.devDeploymentPreset;
  readonly prodDeploymentPreset = this.featureVisibilityService.prodDeploymentPreset;
  readonly devDeploymentSummary = computed(() => this.getPresetSummary(this.devDeploymentPreset()));
  readonly prodDeploymentSummary = computed(() => this.getPresetSummary(this.prodDeploymentPreset()));
  readonly isFeatureVisibilityPresetCustomized = this.featureVisibilityService.isActivePresetCustomized;
  readonly featureVisibilityPresetOptions = computed(() =>
    this.featureVisibilityPresets().map((preset) => ({
      value: preset.id,
      label: preset.label,
    }))
  );
  readonly selectedFeatureVisibilityPreset = computed(() => this.activeFeatureVisibilityPreset()?.id ?? '');
  readonly canUseFeatureVisibilityLocalOverrides = this.featureVisibilityService.canUseLocalOverrides;

  getPresetShareMenuLabel(target: PresetShareTarget): string {
    const labels: Record<PresetShareTarget, string> = {
      local: 'Copy Local URL',
      dev: 'Copy for Dev',
      stg: 'Copy for Stg',
      prod: 'Copy for Prod',
    };
    return labels[target];
  }

  openCreatePresetModal(): void {
    (document.getElementById('create-preset-modal') as HTMLDialogElement | null)?.showModal();
  }

  closeCreatePresetModal(): void {
    (document.getElementById('create-preset-modal') as HTMLDialogElement | null)?.close();
  }

  readonly editingPresetId = signal<string | null>(null);
  readonly editingPresetOverrides = signal<Record<FeatureFlagKey, boolean> | null>(null);
  readonly editingPresetPreferences = signal<DeploymentPreferences>({});
  readonly editingPresetLabel = signal('');
  readonly editingPresetDescription = signal('');
  readonly newPresetId = signal('');
  readonly newPresetLabel = signal('');
  readonly newPresetDescription = signal('');
  readonly editingPreset = computed(() => {
    const presetId = this.editingPresetId();
    return presetId ? this.featureVisibilityPresets().find((preset) => preset.id === presetId) ?? null : null;
  });
  readonly editingPresetSummary = computed(() => this.getPresetSummaryFromOverrides(this.editingPresetOverrides()));

  readonly editingPresetDeploymentDiffs = computed<Set<FeatureFlagKey>>(() => {
    const overrides = this.editingPresetOverrides();
    if (!overrides) return new Set();
    const editingId = this.editingPresetId();
    const targets = this.deploymentTargets();
    const devPreset = this.devDeploymentPreset();
    const prodPreset = this.prodDeploymentPreset();
    const savedPreset = this.editingPreset();
    const diffs = new Set<FeatureFlagKey>();
    for (const key of Object.keys(overrides) as FeatureFlagKey[]) {
      if (editingId === targets.dev && devPreset && overrides[key] !== devPreset.overrides[key]) {
        diffs.add(key);
      } else if (editingId === targets.prod && prodPreset && overrides[key] !== prodPreset.overrides[key]) {
        diffs.add(key);
      } else if (editingId !== targets.dev && editingId !== targets.prod && savedPreset && overrides[key] !== savedPreset.overrides[key]) {
        diffs.add(key);
      }
    }
    return diffs;
  });

  // Profile settings state
  fullName = 'John Doe';
  emailAddress = 'john.doe@example.com';
  phoneNumber = '+1 (555) 123-4567';
  company = 'Trimble Inc.';
  role = 'Project Manager';

  // Preferences settings state
  language = signal<string>('en-US');
  timezone = signal<string>('America/New_York');
  dateFormat = signal<string>('MM/DD/YYYY');
  autoSave = true;
  theme = signal<ThemePreference>('auto');
  useMockData = signal<boolean>(true); // Default to mock data mode for sandbox
  useExtraMockProjects = signal<boolean>(false); // Default to hidden to preserve current prototype behavior
  useIframeViewer = signal<boolean>(false); // Default to tarball (bundled) viewer mode
  /** When true, renders Modus CSS icons (`@trimble-oss/modus-icons-css`) for mapped `modus-wc-icon` hosts. */

  // Preferences dropdown options
  languageOptions = [
    { value: 'en-US', label: 'English (US)' },
    { value: 'en-GB', label: 'English (UK)' },
    { value: 'es', label: 'Spanish' },
    { value: 'fr', label: 'French' },
    { value: 'de', label: 'German' },
  ];

  timezoneOptions = [
    { value: 'America/New_York', label: 'Eastern Time (US & Canada)' },
    { value: 'America/Chicago', label: 'Central Time (US & Canada)' },
    { value: 'America/Denver', label: 'Mountain Time (US & Canada)' },
    { value: 'America/Los_Angeles', label: 'Pacific Time (US & Canada)' },
    { value: 'Europe/London', label: 'London' },
    { value: 'Europe/Paris', label: 'Paris' },
    { value: 'Asia/Tokyo', label: 'Tokyo' },
  ];

  dateFormatOptions = [
    { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
    { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
    { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
    { value: 'DD.MM.YYYY', label: 'DD.MM.YYYY' },
  ];

  themeOptions = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'auto', label: 'Auto' },
  ];

  // Project Settings Options
  sequenceFormatOptions = [
    { value: '0001', label: '0001 (4 digits)' },
    { value: '00001', label: '00001 (5 digits)' },
    { value: '001', label: '001 (3 digits)' },
  ];

  scopeOptions = [
    { value: 'facility', label: 'Facility' },
    { value: 'workshop', label: 'Workshop' },
    { value: 'department', label: 'Department' },
  ];

  backupFrequencyOptions = [
    { label: 'Daily', value: 'daily' },
    { label: 'Weekly', value: 'weekly' },
    { label: 'Monthly', value: 'monthly' },
  ];

  backupLocationOptions = [
    { label: 'Cloud Storage', value: 'cloud' },
    { label: 'Local Storage', value: 'local' },
    { label: 'Both', value: 'both' },
  ];

  // Notifications settings state
  emailNotifications = true;
  pushNotifications = false;
  weeklyDigest = false;

  // Workflows settings state
  workflowsEnabled = true;
  autoAssignTasks = true;
  requireApprovals = false;

  // System Integrations state
  // CAD/BIM Integration
  autocadEnabled = false;
  autocadApiKey = '';
  revitEnabled = false;
  revitApiKey = '';
  teklaEnabled = false;
  teklaApiKey = '';

  // Trimble Connect
  trimbleConnectEnabled = true;
  trimbleConnectProjectId = '';
  trimbleConnectAutoSync = true;

  // ProjectSight
  projectsightEnabled = false;
  projectsightUrl = '';
  projectsightApiKey = '';

  // Backup & Recovery state
  autoBackupEnabled = true;
  backupFrequency = 'daily'; // daily, weekly, monthly
  backupRetentionDays = 30;
  backupLocation = 'cloud'; // cloud, local, both
  disasterRecoveryEnabled = false;
  lastBackupDate = new Date().toISOString();

  // Shop Structure state
  workshops = signal<Workshop[]>([
    {
      id: 'ws-1',
      name: 'Main Fabrication Shop',
      code: 'MFS',
      status: 'active',
      location: 'Building A',
      departmentCount: 2,
    },
    {
      id: 'ws-2',
      name: 'Assembly Workshop',
      code: 'ASW',
      status: 'active',
      location: 'Building B',
      departmentCount: 1,
    },
  ]);

  departments = signal<Department[]>([
    {
      id: 'dept-1',
      workshopId: 'ws-1',
      name: 'Cutting & Drilling',
      code: 'CD',
      color: '#14b8a6', // Teal
      status: 'active',
      stationCount: 3,
    },
    {
      id: 'dept-2',
      workshopId: 'ws-1',
      name: 'Welding & Finishing',
      code: 'WF',
      color: '#ef4444', // Red
      status: 'active',
      stationCount: 2,
    },
    {
      id: 'dept-3',
      workshopId: 'ws-2',
      name: 'Final Assembly',
      code: 'FA',
      color: '#8b5cf6', // Purple
      status: 'active',
      stationCount: 2,
    },
  ]);

  stations = signal<Station[]>([
    {
      id: 'st-1',
      workshopId: 'ws-1',
      departmentId: 'dept-1',
      name: 'CNC Cutting Station',
      code: 'CNC-1',
      status: 'operational',
      currentUtilization: 85,
      equipmentCount: 2,
    },
    {
      id: 'st-2',
      workshopId: 'ws-1',
      departmentId: 'dept-1',
      name: 'Drilling Station A',
      code: 'DR-A',
      status: 'operational',
      currentUtilization: 72,
      equipmentCount: 1,
    },
    {
      id: 'st-3',
      workshopId: 'ws-1',
      departmentId: 'dept-1',
      name: 'Drilling Station B',
      code: 'DR-B',
      status: 'maintenance',
      currentUtilization: 0,
      equipmentCount: 1,
    },
    {
      id: 'st-4',
      workshopId: 'ws-1',
      departmentId: 'dept-2',
      name: 'Welding Station',
      code: 'WLD-1',
      status: 'operational',
      currentUtilization: 91,
      equipmentCount: 3,
    },
    {
      id: 'st-5',
      workshopId: 'ws-1',
      departmentId: 'dept-2',
      name: 'Finishing Station',
      code: 'FIN-1',
      status: 'operational',
      currentUtilization: 68,
      equipmentCount: 2,
    },
    {
      id: 'st-6',
      workshopId: 'ws-2',
      departmentId: 'dept-3',
      name: 'Assembly Line 1',
      code: 'ASM-1',
      status: 'operational',
      currentUtilization: 78,
      equipmentCount: 4,
    },
    {
      id: 'st-7',
      workshopId: 'ws-2',
      departmentId: 'dept-3',
      name: 'Quality Check Station',
      code: 'QC-1',
      status: 'operational',
      currentUtilization: 64,
      equipmentCount: 1,
    },
  ]);

  shopLoading = signal(false);
  expandedWorkshopIds = signal<Set<string>>(new Set(['ws-1']));
  expandedDepartmentIds = signal<Set<string>>(new Set(['dept-1']));

  treeData = computed<WorkshopNode[]>(() => {
    const ws = this.workshops();
    const depts = this.departments();
    const sts = this.stations();
    const expandedWs = this.expandedWorkshopIds();
    const expandedDepts = this.expandedDepartmentIds();

    return ws.map((workshop) => ({
      workshop,
      departments: depts
        .filter((d) => d.workshopId === workshop.id)
        .map((department) => ({
          department,
          stations: sts
            .filter((s) => s.departmentId === department.id)
            .map((station) => ({
              station,
              isExpanded: false,
            })),
          isExpanded: expandedDepts.has(department.id),
        })),
      isExpanded: expandedWs.has(workshop.id),
    }));
  });

  workshopsForFilter = computed(() => this.shopStructure.workshops().map((w) => ({ id: w.id, name: w.name })));

  // Team Members state
  teamMembers = signal<TeamMember[]>([
    {
      id: 'tm-1',
      employeeId: 'EMP001',
      firstName: 'Sarah',
      lastName: 'Johnson',
      email: 'sarah.johnson@example.com',
      phone: '+1 (555) 234-5678',
      role: TeamMemberRole.Supervisor,
      status: TeamMemberStatus.Active,
      workshopIds: ['ws-1'],
      primaryWorkshopId: 'ws-1',
      currentDepartmentId: 'dept-1',
      currentStationId: 'st-1',
      skills: [
        { id: 'sk-1', name: 'CNC Operation', category: 'Machining', level: 'expert' },
        { id: 'sk-2', name: 'Quality Control', category: 'QA', level: 'advanced' },
        { id: 'sk-3', name: 'Team Leadership', category: 'Management', level: 'advanced' },
      ],
      certifications: [
        {
          id: 'cert-1',
          name: 'CNC Operator Level 3',
          issuer: 'NIMS',
          issueDate: new Date('2022-01-15'),
          expiryDate: new Date('2027-01-15'),
          status: 'valid',
        },
        { id: 'cert-2', name: 'Safety Supervisor', issuer: 'OSHA', issueDate: new Date('2023-06-01'), status: 'valid' },
      ],
      availability: { isAvailable: true },
      hireDate: new Date('2019-03-10'),
      createdAt: new Date('2019-03-10'),
      updatedAt: new Date('2024-11-20'),
    },
    {
      id: 'tm-2',
      employeeId: 'EMP002',
      firstName: 'Michael',
      lastName: 'Chen',
      email: 'michael.chen@example.com',
      phone: '+1 (555) 345-6789',
      role: TeamMemberRole.Operator,
      status: TeamMemberStatus.Active,
      workshopIds: ['ws-1'],
      primaryWorkshopId: 'ws-1',
      currentDepartmentId: 'dept-1',
      currentStationId: 'st-2',
      skills: [
        { id: 'sk-4', name: 'Drilling', category: 'Machining', level: 'advanced' },
        { id: 'sk-5', name: 'Blueprint Reading', category: 'Technical', level: 'intermediate' },
      ],
      certifications: [
        {
          id: 'cert-3',
          name: 'Drill Press Operator',
          issuer: 'Trade School',
          issueDate: new Date('2021-09-01'),
          status: 'valid',
        },
      ],
      availability: { isAvailable: true },
      hireDate: new Date('2020-07-15'),
      createdAt: new Date('2020-07-15'),
      updatedAt: new Date('2024-11-15'),
    },
    {
      id: 'tm-3',
      employeeId: 'EMP003',
      firstName: 'Jessica',
      lastName: 'Martinez',
      email: 'jessica.martinez@example.com',
      phone: '+1 (555) 456-7890',
      role: TeamMemberRole.Technician,
      status: TeamMemberStatus.Active,
      workshopIds: ['ws-1', 'ws-2'],
      primaryWorkshopId: 'ws-1',
      currentDepartmentId: 'dept-2',
      currentStationId: 'st-4',
      skills: [
        { id: 'sk-6', name: 'MIG Welding', category: 'Welding', level: 'expert' },
        { id: 'sk-7', name: 'TIG Welding', category: 'Welding', level: 'advanced' },
        { id: 'sk-8', name: 'Welding Inspection', category: 'QA', level: 'intermediate' },
      ],
      certifications: [
        {
          id: 'cert-4',
          name: 'Certified Welder',
          issuer: 'AWS',
          issueDate: new Date('2021-03-20'),
          expiryDate: new Date('2026-03-20'),
          status: 'valid',
        },
        { id: 'cert-5', name: 'Advanced Welding', issuer: 'AWS', issueDate: new Date('2023-01-10'), status: 'valid' },
      ],
      availability: { isAvailable: true },
      hireDate: new Date('2018-11-05'),
      createdAt: new Date('2018-11-05'),
      updatedAt: new Date('2024-10-30'),
    },
    {
      id: 'tm-4',
      employeeId: 'EMP004',
      firstName: 'David',
      lastName: 'Thompson',
      email: 'david.thompson@example.com',
      phone: '+1 (555) 567-8901',
      role: TeamMemberRole.QAInspector,
      status: TeamMemberStatus.Active,
      workshopIds: ['ws-1', 'ws-2'],
      primaryWorkshopId: 'ws-1',
      currentDepartmentId: 'dept-2',
      skills: [
        { id: 'sk-9', name: 'Visual Inspection', category: 'QA', level: 'expert' },
        { id: 'sk-10', name: 'CMM Operation', category: 'Measurement', level: 'advanced' },
        { id: 'sk-11', name: 'NDT Testing', category: 'QA', level: 'intermediate' },
      ],
      certifications: [
        {
          id: 'cert-6',
          name: 'QA Inspector Level 2',
          issuer: 'ASQ',
          issueDate: new Date('2022-05-15'),
          expiryDate: new Date('2027-05-15'),
          status: 'valid',
        },
      ],
      availability: { isAvailable: true },
      hireDate: new Date('2020-01-20'),
      createdAt: new Date('2020-01-20'),
      updatedAt: new Date('2024-11-25'),
    },
    {
      id: 'tm-5',
      employeeId: 'EMP005',
      firstName: 'Emily',
      lastName: 'Rodriguez',
      email: 'emily.rodriguez@example.com',
      phone: '+1 (555) 678-9012',
      role: TeamMemberRole.Engineer,
      status: TeamMemberStatus.Active,
      workshopIds: ['ws-2'],
      primaryWorkshopId: 'ws-2',
      currentDepartmentId: 'dept-3',
      skills: [
        { id: 'sk-12', name: 'Process Engineering', category: 'Engineering', level: 'expert' },
        { id: 'sk-13', name: 'CAD Design', category: 'Design', level: 'advanced' },
        { id: 'sk-14', name: 'Lean Manufacturing', category: 'Process Improvement', level: 'advanced' },
      ],
      certifications: [
        {
          id: 'cert-7',
          name: 'Professional Engineer',
          issuer: 'PE Board',
          issueDate: new Date('2019-08-01'),
          status: 'valid',
        },
        {
          id: 'cert-8',
          name: 'Six Sigma Green Belt',
          issuer: 'ASQ',
          issueDate: new Date('2022-11-10'),
          status: 'valid',
        },
      ],
      availability: { isAvailable: true },
      hireDate: new Date('2017-05-15'),
      createdAt: new Date('2017-05-15'),
      updatedAt: new Date('2024-11-22'),
    },
    {
      id: 'tm-6',
      employeeId: 'EMP006',
      firstName: 'James',
      lastName: 'Wilson',
      email: 'james.wilson@example.com',
      phone: '+1 (555) 789-0123',
      role: TeamMemberRole.Maintenance,
      status: TeamMemberStatus.Active,
      workshopIds: ['ws-1', 'ws-2'],
      primaryWorkshopId: 'ws-1',
      skills: [
        { id: 'sk-15', name: 'Electrical Systems', category: 'Maintenance', level: 'advanced' },
        { id: 'sk-16', name: 'Hydraulics', category: 'Maintenance', level: 'intermediate' },
        { id: 'sk-17', name: 'Preventive Maintenance', category: 'Maintenance', level: 'advanced' },
      ],
      certifications: [
        {
          id: 'cert-9',
          name: 'Industrial Electrician',
          issuer: 'State Board',
          issueDate: new Date('2021-02-28'),
          status: 'valid',
        },
      ],
      availability: { isAvailable: true },
      hireDate: new Date('2019-09-01'),
      createdAt: new Date('2019-09-01'),
      updatedAt: new Date('2024-11-18'),
    },
    {
      id: 'tm-7',
      employeeId: 'EMP007',
      firstName: 'Lisa',
      lastName: 'Anderson',
      email: 'lisa.anderson@example.com',
      phone: '+1 (555) 890-1234',
      role: TeamMemberRole.Operator,
      status: TeamMemberStatus.Training,
      workshopIds: ['ws-2'],
      primaryWorkshopId: 'ws-2',
      currentDepartmentId: 'dept-3',
      currentStationId: 'st-6',
      skills: [
        { id: 'sk-18', name: 'Assembly', category: 'Assembly', level: 'beginner' },
        { id: 'sk-19', name: 'Hand Tools', category: 'General', level: 'intermediate' },
      ],
      certifications: [],
      availability: { isAvailable: true },
      hireDate: new Date('2024-09-15'),
      createdAt: new Date('2024-09-15'),
      updatedAt: new Date('2024-11-27'),
    },
    {
      id: 'tm-8',
      employeeId: 'EMP008',
      firstName: 'Robert',
      lastName: 'Garcia',
      email: 'robert.garcia@example.com',
      phone: '+1 (555) 901-2345',
      role: TeamMemberRole.Lead,
      status: TeamMemberStatus.OnLeave,
      workshopIds: ['ws-2'],
      primaryWorkshopId: 'ws-2',
      currentDepartmentId: 'dept-3',
      skills: [
        { id: 'sk-20', name: 'Assembly Line Management', category: 'Management', level: 'expert' },
        { id: 'sk-21', name: 'Production Scheduling', category: 'Planning', level: 'advanced' },
      ],
      certifications: [
        {
          id: 'cert-10',
          name: 'Production Lead',
          issuer: 'Industry Cert',
          issueDate: new Date('2021-07-01'),
          status: 'valid',
        },
      ],
      availability: {
        isAvailable: false,
        availableFrom: new Date('2024-12-15'),
        unavailableReason: 'Medical Leave',
      },
      hireDate: new Date('2018-03-12'),
      createdAt: new Date('2018-03-12'),
      updatedAt: new Date('2024-11-01'),
    },
  ]);

  teamLoading = signal(false);
  teamSearchQuery = signal('');
  selectedWorkshopFilter = signal<string>('all');
  roleFilter = signal<TeamMemberRole | 'all'>('all');
  statusFilter = signal<TeamMemberStatus | 'all'>('all');
  showWorkshopDropdown = signal(false);
  showRoleDropdown = signal(false);
  showStatusDropdown = signal(false);

  roleOptions = Object.values(TeamMemberRole);
  statusOptions = Object.values(TeamMemberStatus);

  filteredTeamMembers = computed(() => {
    let filtered = this.teamMembers();

    // Search filter
    const query = this.teamSearchQuery().toLowerCase();
    if (query) {
      filtered = filtered.filter(
        (m) =>
          m.firstName.toLowerCase().includes(query) ||
          m.lastName.toLowerCase().includes(query) ||
          m.email.toLowerCase().includes(query)
      );
    }

    // Workshop filter
    if (this.selectedWorkshopFilter() !== 'all') {
      filtered = filtered.filter((m) => m.workshopIds.includes(this.selectedWorkshopFilter()));
    }

    // Role filter
    if (this.roleFilter() !== 'all') {
      filtered = filtered.filter((m) => m.role === this.roleFilter());
    }

    // Status filter
    if (this.statusFilter() !== 'all') {
      filtered = filtered.filter((m) => m.status === this.statusFilter());
    }

    return filtered;
  });

  // User Management State
  users = signal<User[]>([
    {
      id: 'u-1',
      name: 'John Doe',
      email: 'john.doe@example.com',
      role: 'Project Manager',
      licenseType: 'Office/Manager',
      status: 'active',
      lastActive: new Date('2024-11-27'),
      department: 'Management',
    },
    {
      id: 'u-2',
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      role: 'Shop Manager',
      licenseType: 'Office/Manager',
      status: 'active',
      lastActive: new Date('2024-11-27'),
      department: 'Production',
    },
    {
      id: 'u-3',
      name: 'Bob Johnson',
      email: 'bob.johnson@example.com',
      role: 'Fabricator',
      licenseType: 'Shop',
      status: 'active',
      lastActive: new Date('2024-11-26'),
      department: 'Fabrication',
    },
    {
      id: 'u-4',
      name: 'Alice Williams',
      email: 'alice.williams@example.com',
      role: 'QA Inspector',
      licenseType: 'Shop',
      status: 'pending',
      lastActive: new Date('2024-11-25'),
      department: 'Quality',
    },
    {
      id: 'u-5',
      name: 'Charlie Brown',
      email: 'charlie.brown@example.com',
      role: 'Field Technician',
      licenseType: 'Field',
      status: 'active',
      lastActive: new Date('2024-11-27'),
      department: 'Field Operations',
    },
    {
      id: 'u-6',
      name: 'Diana Prince',
      email: 'diana.prince@example.com',
      role: 'Engineer',
      licenseType: 'Office/Manager',
      status: 'active',
      lastActive: new Date('2024-11-26'),
      department: 'Engineering',
    },
    {
      id: 'u-7',
      name: 'Frank Miller',
      email: 'frank.miller@example.com',
      role: 'Welder',
      licenseType: 'Shop',
      status: 'inactive',
      lastActive: new Date('2024-10-15'),
      department: 'Fabrication',
    },
    {
      id: 'u-8',
      name: 'Grace Lee',
      email: 'grace.lee@example.com',
      role: 'Estimator',
      licenseType: 'Office/Manager',
      status: 'pending',
      lastActive: new Date('2024-11-20'),
      department: 'Sales',
    },
  ]);

  roles = signal<Role[]>([
    {
      id: 'r-1',
      name: 'Project Manager',
      description: 'Full project oversight and management capabilities',
      userCount: 2,
      permissions: ['manage_projects', 'view_reports', 'assign_tasks', 'manage_budget', 'approve_changes'],
    },
    {
      id: 'r-2',
      name: 'Shop Manager',
      description: 'Workshop operations and production management',
      userCount: 1,
      permissions: ['manage_shop', 'view_production', 'assign_work', 'manage_equipment', 'approve_materials'],
    },
    {
      id: 'r-3',
      name: 'Engineer',
      description: 'Engineering design and technical oversight',
      userCount: 1,
      permissions: ['create_designs', 'review_plans', 'approve_technical', 'manage_specs'],
    },
    {
      id: 'r-4',
      name: 'Fabricator',
      description: 'Execute fabrication work and update job status',
      userCount: 2,
      permissions: ['view_work', 'update_status', 'log_time', 'view_drawings'],
    },
    {
      id: 'r-5',
      name: 'QA Inspector',
      description: 'Quality assurance and inspection duties',
      userCount: 1,
      permissions: ['view_work', 'approve_quality', 'create_reports', 'fail_inspection'],
    },
    {
      id: 'r-6',
      name: 'Field Technician',
      description: 'Field installation and service',
      userCount: 1,
      permissions: ['view_field_work', 'update_installation', 'capture_photos', 'log_field_time'],
    },
  ]);

  licenseTypes = signal<LicenseType[]>([
    {
      id: 'l-1',
      name: 'Office/Manager',
      description: 'Full office features, project management, and reporting',
      features: [
        'Project Management',
        'Reports & Analytics',
        'User Management',
        'Budgeting & Estimating',
        'Full System Access',
      ],
      assigned: 5,
      total: 10,
    },
    {
      id: 'l-2',
      name: 'Shop',
      description: 'Workshop operations, fabrication tracking, and quality control',
      features: ['Workshop Operations', 'Fabrication Tracking', 'Quality Control', 'Mobile Access', 'Time Logging'],
      assigned: 12,
      total: 20,
    },
    {
      id: 'l-3',
      name: 'Field',
      description: 'Field installation tracking and mobile access',
      features: ['Mobile Access', 'Field Tracking', 'Installation Data', 'Photo Capture', 'Offline Mode'],
      assigned: 8,
      total: 15,
    },
  ]);

  allPermissions = signal<Permission[]>([
    // Projects permissions
    {
      id: 'p-1',
      name: 'View Projects',
      description: 'View project list and details',
      category: PermissionCategory.Projects,
    },
    { id: 'p-2', name: 'Create Projects', description: 'Create new projects', category: PermissionCategory.Projects },
    { id: 'p-3', name: 'Edit Projects', description: 'Modify project details', category: PermissionCategory.Projects },
    { id: 'p-4', name: 'Delete Projects', description: 'Delete projects', category: PermissionCategory.Projects },
    {
      id: 'p-5',
      name: 'Manage Budget',
      description: 'View and edit project budgets',
      category: PermissionCategory.Projects,
    },

    // Workshop permissions
    {
      id: 'w-1',
      name: 'View Workshop',
      description: 'View workshop operations',
      category: PermissionCategory.Workshop,
    },
    {
      id: 'w-2',
      name: 'Assign Work',
      description: 'Assign work to team members',
      category: PermissionCategory.Workshop,
    },
    {
      id: 'w-3',
      name: 'Update Status',
      description: 'Update work package status',
      category: PermissionCategory.Workshop,
    },
    {
      id: 'w-4',
      name: 'Approve Quality',
      description: 'Approve quality inspections',
      category: PermissionCategory.Workshop,
    },
    {
      id: 'w-5',
      name: 'Manage Equipment',
      description: 'Manage workshop equipment',
      category: PermissionCategory.Workshop,
    },

    // Reports permissions
    {
      id: 'rep-1',
      name: 'View Reports',
      description: 'Access reports and analytics',
      category: PermissionCategory.Reports,
    },
    { id: 'rep-2', name: 'Create Reports', description: 'Create custom reports', category: PermissionCategory.Reports },
    { id: 'rep-3', name: 'Export Data', description: 'Export data to files', category: PermissionCategory.Reports },

    // Users permissions
    { id: 'u-1', name: 'View Users', description: 'View user list', category: PermissionCategory.Users },
    { id: 'u-2', name: 'Invite Users', description: 'Invite new users', category: PermissionCategory.Users },
    { id: 'u-3', name: 'Edit Users', description: 'Modify user details', category: PermissionCategory.Users },
    {
      id: 'u-4',
      name: 'Deactivate Users',
      description: 'Deactivate user accounts',
      category: PermissionCategory.Users,
    },

    // Settings permissions
    { id: 's-1', name: 'View Settings', description: 'View system settings', category: PermissionCategory.Settings },
    { id: 's-2', name: 'Edit Settings', description: 'Modify system settings', category: PermissionCategory.Settings },
    { id: 's-3', name: 'Manage Roles', description: 'Create and edit roles', category: PermissionCategory.Settings },
    {
      id: 's-4',
      name: 'Manage Licenses',
      description: 'Manage license assignments',
      category: PermissionCategory.Settings,
    },
  ]);

  permissionMatrix = signal<PermissionMatrix[]>([
    {
      roleId: 'r-1',
      roleName: 'Project Manager',
      permissions: {
        'p-1': true,
        'p-2': true,
        'p-3': true,
        'p-4': true,
        'p-5': true,
        'w-1': true,
        'w-2': true,
        'w-3': true,
        'w-4': false,
        'w-5': false,
        'rep-1': true,
        'rep-2': true,
        'rep-3': true,
        'u-1': true,
        'u-2': true,
        'u-3': false,
        'u-4': false,
        's-1': true,
        's-2': false,
        's-3': false,
        's-4': false,
      },
    },
    {
      roleId: 'r-2',
      roleName: 'Shop Manager',
      permissions: {
        'p-1': true,
        'p-2': false,
        'p-3': false,
        'p-4': false,
        'p-5': false,
        'w-1': true,
        'w-2': true,
        'w-3': true,
        'w-4': true,
        'w-5': true,
        'rep-1': true,
        'rep-2': false,
        'rep-3': true,
        'u-1': true,
        'u-2': false,
        'u-3': false,
        'u-4': false,
        's-1': true,
        's-2': false,
        's-3': false,
        's-4': false,
      },
    },
    {
      roleId: 'r-3',
      roleName: 'Engineer',
      permissions: {
        'p-1': true,
        'p-2': true,
        'p-3': true,
        'p-4': false,
        'p-5': true,
        'w-1': true,
        'w-2': false,
        'w-3': false,
        'w-4': false,
        'w-5': false,
        'rep-1': true,
        'rep-2': true,
        'rep-3': true,
        'u-1': false,
        'u-2': false,
        'u-3': false,
        'u-4': false,
        's-1': false,
        's-2': false,
        's-3': false,
        's-4': false,
      },
    },
    {
      roleId: 'r-4',
      roleName: 'Fabricator',
      permissions: {
        'p-1': true,
        'p-2': false,
        'p-3': false,
        'p-4': false,
        'p-5': false,
        'w-1': true,
        'w-2': false,
        'w-3': true,
        'w-4': false,
        'w-5': false,
        'rep-1': false,
        'rep-2': false,
        'rep-3': false,
        'u-1': false,
        'u-2': false,
        'u-3': false,
        'u-4': false,
        's-1': false,
        's-2': false,
        's-3': false,
        's-4': false,
      },
    },
    {
      roleId: 'r-5',
      roleName: 'QA Inspector',
      permissions: {
        'p-1': true,
        'p-2': false,
        'p-3': false,
        'p-4': false,
        'p-5': false,
        'w-1': true,
        'w-2': false,
        'w-3': false,
        'w-4': true,
        'w-5': false,
        'rep-1': true,
        'rep-2': true,
        'rep-3': true,
        'u-1': false,
        'u-2': false,
        'u-3': false,
        'u-4': false,
        's-1': false,
        's-2': false,
        's-3': false,
        's-4': false,
      },
    },
    {
      roleId: 'r-6',
      roleName: 'Field Technician',
      permissions: {
        'p-1': true,
        'p-2': false,
        'p-3': false,
        'p-4': false,
        'p-5': false,
        'w-1': false,
        'w-2': false,
        'w-3': true,
        'w-4': false,
        'w-5': false,
        'rep-1': false,
        'rep-2': false,
        'rep-3': false,
        'u-1': false,
        'u-2': false,
        'u-3': false,
        'u-4': false,
        's-1': false,
        's-2': false,
        's-3': false,
        's-4': false,
      },
    },
  ]);

  // User Management filters
  userSearchQuery = signal('');
  roleSearchQuery = signal('');

  filteredUsers = computed(() => {
    const query = this.userSearchQuery().toLowerCase();
    if (!query) return this.users();
    return this.users().filter(
      (u) =>
        u.name.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query) ||
        u.role.toLowerCase().includes(query)
    );
  });

  filteredRoles = computed(() => {
    const query = this.roleSearchQuery().toLowerCase();
    if (!query) return this.roles();
    return this.roles().filter(
      (r) => r.name.toLowerCase().includes(query) || r.description.toLowerCase().includes(query)
    );
  });

  activeUsersCount = computed(() => this.users().filter((u) => u.status === 'active').length);
  usersCount = computed(() => this.users().length);
  rolesCount = computed(() => this.roles().length);

  // --- Profile handlers ---

  onFullNameChange(event: CustomEvent<string> | Event): void {
    this.fullName = extractModusValue(event);
  }

  onEmailChange(event: CustomEvent<string> | Event): void {
    this.emailAddress = extractModusValue(event);
  }

  onPhoneChange(event: CustomEvent<string> | Event): void {
    this.phoneNumber = extractModusValue(event);
  }

  onCompanyChange(event: CustomEvent<string> | Event): void {
    this.company = extractModusValue(event);
  }

  onRoleChange(event: CustomEvent<string> | Event): void {
    this.role = extractModusValue(event);
  }

  // --- Preferences handlers ---

  onLanguageChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    if (value) this.language.set(value);
  }

  onTimezoneChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    if (value) this.timezone.set(value);
  }

  onDateFormatChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    if (value) this.dateFormat.set(value);
  }

  onAutoSaveChange(): void {
    this.autoSave = !this.autoSave;
  }

  onThemeChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event) as ThemePreference;
    if (value && ['light', 'dark', 'auto'].includes(value)) {
      this.theme.set(value);
      this.themeService.setThemePreference(value);
    }
  }

  onMockDataToggle(): void {
    const newValue = !this.useMockData();
    this.useMockData.set(newValue);
    this.dataAccessFacade.setMockDataMode(newValue);
    this.toastService.info(`Switched to ${newValue ? 'mock' : 'database'} data mode`);
  }

  onExtraMockProjectsToggle(): void {
    const newValue = !this.useExtraMockProjects();
    this.useExtraMockProjects.set(newValue);
    this.dataAccessFacade.setExtraMockProjectsMode(newValue);
    this.toastService.info(`${newValue ? 'Enabled' : 'Disabled'} extra mock projects`);
  }

  onViewerModeToggle(): void {
    const newValue = !this.useIframeViewer();
    this.useIframeViewer.set(newValue);
    localStorage.setItem(STORAGE_KEYS.viewerMode, newValue ? 'iframe' : 'tarball');
    this.toastService.info(`Switched to ${newValue ? 'federated (iframe)' : 'tarball (bundled)'} viewer`);
  }

  openShopFloorMode(): void {
    if (!this.featureVisibilityService.isVisible('shopFloor')()) {
      this.toastService.info('Shop Floor is hidden in the current visibility profile');
      return;
    }
    this.toastService.info('Switching to Shop Floor mode');
    void this.router.navigate(['/shop']);
  }

  onFeatureVisibilityToggle(flag: FeatureFlagViewModel): void {
    if (!this.featureVisibilityService.canUseLocalOverrides) return;
    if (this.isFeatureVisibilityToggleDisabled(flag.key)) return;
    this.featureVisibilityService.setOverride(flag.key, !flag.visible);
  }

  isFeatureVisibilityToggleDisabled(flagKey: FeatureFlagKey): boolean {
    return this.featureVisibilityService.isParentDisabled(flagKey);
  }

  getFeatureVisibilityParentKey(flagKey: FeatureFlagKey): FeatureFlagKey | null {
    return this.featureVisibilityService.getParentFlag(flagKey) ?? null;
  }

  getFeatureVisibilityParentLabel(flagKey: FeatureFlagKey): string | null {
    const parentKey = this.featureVisibilityService.getParentFlag(flagKey);
    if (!parentKey) return null;
    return this.featureVisibilityFlags().find((flag) => flag.key === parentKey)?.label ?? null;
  }

  getFeatureVisibilityToggleDepth(flagKey: FeatureFlagKey): number {
    let depth = 0;
    let current = this.featureVisibilityService.getParentFlag(flagKey);
    const visited = new Set<FeatureFlagKey>();

    while (current && !visited.has(current)) {
      visited.add(current);
      depth += 1;
      current = this.featureVisibilityService.getParentFlag(current);
    }

    return depth;
  }

  hasFeatureVisibilitySubToggles(flagKey: FeatureFlagKey): boolean {
    return this.featureVisibilityFlags().some((flag) => this.featureVisibilityService.getParentFlag(flag.key) === flagKey);
  }

  getFeatureVisibilitySubToggleCount(flagKey: FeatureFlagKey): number {
    return this.featureVisibilityFlags().filter((flag) => this.featureVisibilityService.getParentFlag(flag.key) === flagKey).length;
  }

  getPresetSummary(preset: FeatureVisibilityPreset | null): { visible: number; hidden: number; total: number } {
    if (!preset) return { visible: 0, hidden: 0, total: 0 };
    return this.getPresetSummaryFromOverrides(preset.overrides);
  }

  getPresetSummaryFromOverrides(
    overrides: Record<FeatureFlagKey, boolean> | null
  ): { visible: number; hidden: number; total: number } {
    if (!overrides) return { visible: 0, hidden: 0, total: 0 };
    const values = Object.values(overrides);
    const visible = values.filter((value) => value).length;
    const hidden = values.length - visible;
    return { visible, hidden, total: values.length };
  }

  isFeatureVisibilityToggleVisible(flagKey: FeatureFlagKey): boolean {
    const parent = this.featureVisibilityService.getParentFlag(flagKey);
    if (!parent) return true;
    return this.featureVisibilityService.isVisible(parent)();
  }

  getVisibleFeatureVisibilityFlags(flags: FeatureFlagViewModel[]): FeatureFlagViewModel[] {
    return flags.filter((flag) => this.isFeatureVisibilityToggleVisible(flag.key));
  }

  onResetFeatureVisibilityToEnvironment(): void {
    if (!this.featureVisibilityService.canUseLocalOverrides) return;
    this.featureVisibilityService.resetToEnvironmentDefaults();
    this.toastService.info('Feature visibility reset to environment defaults');
  }


  onSaveCurrentVisibilityToPreset(): void {
    if (!this.featureVisibilityService.canUseLocalOverrides) return;
    const preset = this.activeFeatureVisibilityPreset();
    if (!preset) return;
    this.featureVisibilityService.saveCurrentStateToPreset(preset.id);
    const updatedPreset = this.featureVisibilityPresets().find((p) => p.id === preset.id);
    this.toastService.success(`Saved current visibility to "${updatedPreset?.label ?? preset.label}"`);
    this.syncPresetToDevServer(preset.id, updatedPreset?.overrides ?? preset.overrides, {
      label: updatedPreset?.label,
      description: updatedPreset?.description,
    });
  }

  private syncPresetToDevServer(
    presetId: string,
    overrides: Record<FeatureFlagKey, boolean>,
    metadata?: { label?: string; description?: string },
  ): void {
    const payloadOverrides = Object.entries(overrides).reduce<Record<string, boolean>>((acc, [key, value]) => {
      acc[key] = value;
      return acc;
    }, {});

    const payload: Record<string, unknown> = { id: presetId, overrides: payloadOverrides };
    if (metadata?.label !== undefined) {
      payload['label'] = metadata.label;
    }
    if (metadata?.description !== undefined) {
      payload['description'] = metadata.description;
    }

    const FV_SYNC_SERVER = 'http://localhost:4250/fv/sync-preset';
    fetch(FV_SYNC_SERVER, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then((res) => {
        if (res.ok) {
          this.toastService.info('Preset synced to source code via fv-watch');
        }
      })
      .catch(() => {
        // fv-watch server not running — silent fail, user can run npx nx fv-sync fabui-design manually
      });
  }

  onActivatePreset(presetId: string): void {
    this.featureVisibilityService.setActivePreset(presetId);
    const preset = this.featureVisibilityPresets().find((p) => p.id === presetId);
    this.toastService.info(`"${preset?.label ?? presetId}" is now your active local preset`);
  }

  onActivatePresetFromSelect(event: CustomEvent<string> | Event): void {
    const presetId = extractModusValue(event);
    if (presetId) this.onActivatePreset(presetId);
  }

  onEditPreset(preset: FeatureVisibilityPreset): void {
    this.editingPresetId.set(preset.id);
    this.editingPresetOverrides.set({ ...preset.overrides });
    this.editingPresetPreferences.set({ ...preset.preferences });
    this.editingPresetLabel.set(preset.label);
    this.editingPresetDescription.set(preset.description ?? '');
  }

  onCancelEditPreset(): void {
    // If cancelling an edit on the active preset, restore its saved overrides
    // to undo any live changes that were applied during editing.
    const editingId = this.editingPresetId();
    if (editingId && editingId === this.activeFeatureVisibilityPreset()?.id) {
      this.featureVisibilityService.setActivePreset(editingId);
    }
    this.editingPresetId.set(null);
    this.editingPresetOverrides.set(null);
    this.editingPresetPreferences.set({});
    this.editingPresetLabel.set('');
    this.editingPresetDescription.set('');
  }

  onToggleEditingPresetFlag(flagKey: FeatureFlagKey): void {
    const current = this.editingPresetOverrides();
    if (!current) return;
    const newValue = !current[flagKey];

    const updated: typeof current = { ...current, [flagKey]: newValue };

    // When enabling a flag that belongs to a variant group, auto-disable siblings
    // so at most one member of the group is active at a time.
    if (newValue) {
      for (const group of FEATURE_VISIBILITY_GROUPS) {
        for (const vg of group.variantGroups ?? []) {
          if (vg.keys.includes(flagKey)) {
            for (const sibling of vg.keys) {
              if (sibling !== flagKey) {
                updated[sibling] = false;
              }
            }
          }
        }
      }
    }

    this.editingPresetOverrides.set(updated);

    // When editing the active preset, apply the change immediately so the app
    // reflects it in real time — no need to hit Save to see the effect.
    const isActivePreset = this.editingPreset()?.id === this.activeFeatureVisibilityPreset()?.id;
    if (isActivePreset) {
      this.featureVisibilityService.setOverride(flagKey, newValue);
      if (newValue) {
        for (const group of FEATURE_VISIBILITY_GROUPS) {
          for (const vg of group.variantGroups ?? []) {
            if (vg.keys.includes(flagKey)) {
              for (const sibling of vg.keys) {
                if (sibling !== flagKey) {
                  this.featureVisibilityService.setOverride(sibling, false);
                }
              }
            }
          }
        }
      }
    }
  }

  onEditingPresetDataSourceChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    if (value === 'mock' || value === 'live') {
      this.editingPresetPreferences.update((p) => ({ ...p, projectDataSource: value }));
    }
  }

  onEditingPresetExtraMockToggle(): void {
    this.editingPresetPreferences.update((p) => ({ ...p, extraMockProjects: !p.extraMockProjects }));
  }

  onEditingPresetViewerModeChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    if (value === 'iframe' || value === 'tarball') {
      this.editingPresetPreferences.update((p) => ({ ...p, viewerMode: value }));
    }
  }

  onSaveEditedPreset(): void {
    const preset = this.editingPreset();
    const overrides = this.editingPresetOverrides();
    if (!preset || !overrides) return;

    const label = this.editingPresetLabel().trim() || preset.id;
    const description = this.editingPresetDescription().trim();

    this.featureVisibilityService.updatePresetMetadata(preset.id, label, description);
    this.featureVisibilityService.updatePresetOverrides(preset.id, overrides);
    this.featureVisibilityService.updatePresetPreferences(preset.id, this.editingPresetPreferences());
    this.syncPresetToDevServer(preset.id, overrides, { label, description });
    this.toastService.success(`Saved "${label}" preset`);
    this.onCancelEditPreset();
  }

  onEditingPresetLabelChange(event: CustomEvent<string> | Event): void {
    this.editingPresetLabel.set(extractModusValue(event));
  }

  onEditingPresetDescriptionChange(event: CustomEvent<string> | Event): void {
    this.editingPresetDescription.set(extractModusValue(event));
  }

  onCreatePresetFromActive(): void {
    const sourcePreset = this.activeFeatureVisibilityPreset();
    const overrides = this.featureVisibilityFlags().reduce<Record<FeatureFlagKey, boolean>>((acc, flag) => {
      acc[flag.key] = flag.visible;
      return acc;
    }, {} as Record<FeatureFlagKey, boolean>);
    const presetId = this.newPresetId().trim();
    if (!presetId) {
      this.toastService.info('Preset ID is required');
      return;
    }

    this.featureVisibilityService.createPreset(
      presetId,
      this.newPresetLabel().trim() || presetId,
      this.newPresetDescription().trim() || `Custom preset based on ${sourcePreset?.label ?? 'current visibility'}`,
      overrides
    );
    const label = this.newPresetLabel().trim() || presetId;
    const description =
      this.newPresetDescription().trim() || `Custom preset based on ${sourcePreset?.label ?? 'current visibility'}`;
    this.syncPresetToDevServer(presetId, overrides, { label, description });
    this.toastService.success(`Created "${this.newPresetLabel().trim() || presetId}" preset`);
    this.newPresetId.set('');
    this.newPresetLabel.set('');
    this.newPresetDescription.set('');
    this.closeCreatePresetModal();
  }

  onNewPresetIdChange(event: CustomEvent<string> | Event): void {
    this.newPresetId.set(extractModusValue(event));
  }

  onNewPresetLabelChange(event: CustomEvent<string> | Event): void {
    this.newPresetLabel.set(extractModusValue(event));
  }

  onNewPresetDescriptionChange(event: CustomEvent<string> | Event): void {
    this.newPresetDescription.set(extractModusValue(event));
  }

  onDeletePreset(preset: FeatureVisibilityPreset): void {
    this.featureVisibilityService.deletePreset(preset.id);
    if (this.editingPresetId() === preset.id) {
      this.onCancelEditPreset();
    }
    this.toastService.info(`Deleted "${preset.label}" preset`);
  }

  isCorePreset(presetId: string): boolean {
    return presetId === 'internal-all' || presetId === 'developer-default' || presetId === 'may26-shareout';
  }

  onDuplicatePreset(preset: FeatureVisibilityPreset): void {
    const duplicateId = `${preset.id}-copy`;
    this.featureVisibilityService.createPreset(
      duplicateId,
      `${preset.label} Copy`,
      `Duplicate of ${preset.label}`,
      { ...preset.overrides }
    );
    this.syncPresetToDevServer(duplicateId, preset.overrides, {
      label: `${preset.label} Copy`,
      description: `Duplicate of ${preset.label}`,
    });
    this.toastService.success(`Duplicated "${preset.label}"`);
  }

  onAssignPresetToTarget(target: 'dev' | 'prod', event: CustomEvent<string> | Event): void {
    const presetId = extractModusValue(event);
    if (!presetId) return;
    this.featureVisibilityService.setDeploymentTarget(target, presetId);
    this.syncDeploymentTargetToDevServer(target, presetId);
    this.toastService.success(`Assigned "${presetId}" to ${target.toUpperCase()} deployment`);
  }

  private syncDeploymentTargetToDevServer(target: 'dev' | 'prod', presetId: string): void {
    fetch('http://localhost:4250/fv/sync-deployment-target', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target, presetId }),
    }).catch(() => {
      // Intentionally silent when fv-watch is not running.
    });
  }

  isVisibilityGroupCollapsed(groupId: string): boolean {
    return this.collapsedVisibilityGroups().has(groupId);
  }

  toggleVisibilityGroup(groupId: string): void {
    this.collapsedVisibilityGroups.update((current) => {
      const next = new Set(current);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  }

  onResetActivePresetDefinition(): void {
    if (!this.featureVisibilityService.canUseLocalOverrides) return;
    const preset = this.activeFeatureVisibilityPreset();
    if (!preset) return;
    this.featureVisibilityService.resetPresetToDefault(preset.id);
    this.toastService.info(`Reset "${preset.label}" preset to defaults`);
  }

  onSharePresetUrl(preset: FeatureVisibilityPreset, target: PresetShareTarget): void {
    if (!this.featureVisibilityService.canUseLocalOverrides) return;

    const url = this.featureVisibilityService.generateShareableUrlForEnv(preset.id, target);
    const envLabel = target === 'local' ? 'local' : target.charAt(0).toUpperCase() + target.slice(1);
    void this.copyFeatureVisibilityShareUrl(url, `Copied ${envLabel} URL for "${preset.label}"`);
  }

  onCopyCurrentFeatureVisibilityStateUrl(): void {
    if (!this.featureVisibilityService.canUseLocalOverrides) return;
    const url = this.featureVisibilityService.generateShareableUrl('state');
    void this.copyFeatureVisibilityShareUrl(url, 'Copied current feature visibility URL');
  }

  private async copyFeatureVisibilityShareUrl(url: string, successMessage: string): Promise<void> {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else if (typeof document !== 'undefined') {
        const textarea = document.createElement('textarea');
        textarea.value = url;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'absolute';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      } else {
        throw new Error('Clipboard unavailable');
      }
      this.toastService.success(successMessage);
    } catch {
      this.toastService.info('Could not copy URL to clipboard');
    }
  }

  // Preview mode removed to reduce UX ambiguity; selection now opens editor directly.

  // --- Notification handlers ---

  onEmailNotificationsChange(): void {
    this.emailNotifications = !this.emailNotifications;
  }

  onPushNotificationsChange(): void {
    this.pushNotifications = !this.pushNotifications;
  }

  onWeeklyDigestChange(): void {
    this.weeklyDigest = !this.weeklyDigest;
  }

  // --- Security handlers ---

  onChangePassword(): void {
    this.toastService.info('Change password dialog coming soon');
  }

  onEnable2FA(): void {
    this.toastService.info('Two-factor authentication setup coming soon');
  }

  // --- Workflow handlers ---

  onWorkflowsEnabledChange(): void {
    this.workflowsEnabled = !this.workflowsEnabled;
  }

  onAutoAssignTasksChange(): void {
    this.autoAssignTasks = !this.autoAssignTasks;
  }

  onRequireApprovalsChange(): void {
    this.requireApprovals = !this.requireApprovals;
  }

  // --- User Management handlers ---

  onInviteUser(): void {
    this.toastService.info('User invite dialog coming soon');
  }

  onUserSearchChange(event: CustomEvent<string> | Event): void {
    this.userSearchQuery.set(extractModusValue(event));
  }

  getUserStatusColor(status: string): string {
    switch (status) {
      case 'active':
        return 'success';
      case 'pending':
        return 'warning';
      case 'inactive':
        return 'secondary';
      default:
        return 'secondary';
    }
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString();
  }

  onResendInvite(user: User): void {
    this.toastService.info(`Invitation resent to ${user.email}`);
  }

  onEditUser(user: User): void {
    this.toastService.info(`Edit user dialog for ${user.name} coming soon`);
  }

  onDeactivateUser(user: User): void {
    this.users.update((users) => users.map((u) => (u.id === user.id ? { ...u, status: 'inactive' as const } : u)));
    this.toastService.success(`${user.name} has been deactivated`);
  }

  // --- Roles handlers ---

  onCreateRole(): void {
    this.toastService.info('Create role dialog coming soon');
  }

  onRoleSearchChange(event: CustomEvent<string> | Event): void {
    this.roleSearchQuery.set(extractModusValue(event));
  }

  onEditRole(role: Role): void {
    this.toastService.info(`Edit role dialog for ${role.name} coming soon`);
  }

  onDeleteRole(role: Role): void {
    this.roles.update((roles) => roles.filter((r) => r.id !== role.id));
    this.toastService.success(`Role "${role.name}" has been deleted`);
  }

  // --- Permissions Matrix handlers ---

  getPermissionsByCategory(category: PermissionCategory): Permission[] {
    return this.allPermissions().filter((p) => p.category === category);
  }

  hasPermissionInMatrix(roleId: string, permissionId: string): boolean {
    const matrix = this.permissionMatrix().find((m) => m.roleId === roleId);
    return matrix?.permissions[permissionId] ?? false;
  }

  togglePermission(roleId: string, permissionId: string): void {
    this.permissionMatrix.update((matrix) =>
      matrix.map((m) => {
        if (m.roleId !== roleId) return m;
        return {
          ...m,
          permissions: {
            ...m.permissions,
            [permissionId]: !m.permissions[permissionId],
          },
        };
      })
    );
  }

  // --- Licensing handlers ---

  onManageLicense(license: LicenseType): void {
    this.toastService.info(`License management for ${license.name} coming soon`);
  }

  getLicenseUtilization(license: LicenseType): number {
    return license.total > 0 ? Math.round((license.assigned / license.total) * 100) : 0;
  }

  getLicenseUtilizationColor(utilization: number): string {
    if (utilization >= 90) return 'var(--modus-danger)';
    if (utilization >= 70) return 'var(--modus-warning)';
    return 'var(--modus-success)';
  }

  // --- CAD/BIM Integration handlers ---

  onAutocadEnabledChange(): void {
    this.autocadEnabled = !this.autocadEnabled;
  }

  onAutocadApiKeyChange(event: CustomEvent<string> | Event): void {
    this.autocadApiKey = extractModusValue(event);
  }

  onRevitEnabledChange(): void {
    this.revitEnabled = !this.revitEnabled;
  }

  onRevitApiKeyChange(event: CustomEvent<string> | Event): void {
    this.revitApiKey = extractModusValue(event);
  }

  onTeklaEnabledChange(): void {
    this.teklaEnabled = !this.teklaEnabled;
  }

  onTeklaApiKeyChange(event: CustomEvent<string> | Event): void {
    this.teklaApiKey = extractModusValue(event);
  }

  // --- Trimble Connect handlers ---

  onTrimbleConnectEnabledChange(): void {
    this.trimbleConnectEnabled = !this.trimbleConnectEnabled;
  }

  onTrimbleConnectProjectIdChange(event: CustomEvent<string> | Event): void {
    this.trimbleConnectProjectId = extractModusValue(event);
  }

  onTrimbleConnectAutoSyncChange(): void {
    this.trimbleConnectAutoSync = !this.trimbleConnectAutoSync;
  }

  // --- ProjectSight handlers ---

  onProjectsightEnabledChange(): void {
    this.projectsightEnabled = !this.projectsightEnabled;
  }

  onProjectsightUrlChange(event: CustomEvent<string> | Event): void {
    this.projectsightUrl = extractModusValue(event);
  }

  onProjectsightApiKeyChange(event: CustomEvent<string> | Event): void {
    this.projectsightApiKey = extractModusValue(event);
  }

  // --- Backup handlers ---

  onAutoBackupEnabledChange(): void {
    this.autoBackupEnabled = !this.autoBackupEnabled;
  }

  onBackupFrequencyChange(event: CustomEvent<string> | Event): void {
    this.backupFrequency = extractModusValue(event) || this.backupFrequency;
  }

  onBackupLocationChange(event: CustomEvent<string> | Event): void {
    this.backupLocation = extractModusValue(event) || this.backupLocation;
  }

  onDisasterRecoveryEnabledChange(): void {
    this.disasterRecoveryEnabled = !this.disasterRecoveryEnabled;
  }

  // --- Global actions ---

  onSave(): void {
    this.toastService.success('Settings saved successfully');
  }

  onReset(): void {
    this.toastService.info('Settings reset to defaults');
  }
}
