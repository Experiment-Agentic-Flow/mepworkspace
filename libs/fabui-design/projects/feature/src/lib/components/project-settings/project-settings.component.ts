import {
  ChangeDetectionStrategy,
  Component,
  signal,
  computed,
  inject,
  HostListener,
  ElementRef,
  effect,
  input,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { DataAccessFacade, Project as ProjectModel, ProjectStatus } from '@hcworkspace/fabui-design/shared/data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ModusWcButtonComponent, ModusWcTextInputComponent } from '@hcworkspace/fabui-design/ui-components';
import {
  TagStandardsService,
  TagType,
  TagCategory as StandardTagCategory,
  MODUS_SEMANTIC_COLORS,
} from '@hcworkspace/fabui-design/shared/data-access';
import { MiniSidenavComponent, type NavItem, MOBILE_BREAKPOINT } from '@hcworkspace/fabui-design/shared/feature';
import {
  extractModusValue,
  extractModusDateValue,
  extractModusNumberValue,
  extractModusBooleanValue,
  STORAGE_KEYS,
  PROJECT_COLOR_PALETTE,
  generateInitials,
  formatDateCompact,
  FeatureVisibilityService,
} from '@hcworkspace/fabui-design/shared/util';
import { ProjectSettingsHeaderComponent } from './project-settings-header/project-settings-header.component';
import { GeneralSectionComponent } from './sections/general-section/general-section.component';
import { LocationSectionComponent } from './sections/location-section/location-section.component';
import { KeyContactsSectionComponent } from './sections/key-contacts-section/key-contacts-section.component';
import { IntegrationsSectionComponent } from './sections/integrations-section/integrations-section.component';
import { TagsSectionComponent } from './sections/tags-section/tags-section.component';
import { PROJECT_MAX_TAGS } from '../../constants/project-tag-limits';
import { NotificationsSectionComponent } from './sections/notifications-section/notifications-section.component';
import { MoreDetailsSectionComponent } from './sections/more-details-section/more-details-section.component';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

// Use the standard TagCategory enum for consistency
type TagCategory = StandardTagCategory;

type SettingsSection =
  | 'general'
  | 'location'
  | 'more-details'
  | 'danger-zone'
  | 'key-contacts'
  | 'integrations'
  | 'notifications'
  | 'tags';

// NavItem interface is now imported from SettingsLayoutComponent

// SavedContact interface for autocomplete
interface SavedContact {
  name: string;
  email?: string;
  roles: ('gc' | 'pm' | 'foreman' | 'architect' | 'cm' | 'superintendent' | 'engineer')[]; // Roles this person has been used for
  lastUsed: number; // Timestamp
  initials?: string; // For avatar display
}

interface SelectOption {
  value: string;
  label: string;
}

// Team & Access interfaces
type ConflictStatus = 'synced' | 'conflict' | 'corsa-only' | 'pending-sync';

interface ExternalRole {
  system: 'trimble_connect' | 'projectsight';
  role: string;
  isEquivalent: boolean; // Does it match expected Corsa mapping?
  expectedRole?: string; // What we expected based on mapping
  lastSynced?: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string; // Corsa role
  licenseType: string;
  status: 'active' | 'pending' | 'inactive';
  lastActive: string;
  // External system info
  externalRoles?: ExternalRole[];
  conflictStatus: ConflictStatus;
  conflictNote?: string; // Admin note if conflict acknowledged
}

interface RoleMapping {
  corsaRole: string;
  connectEquivalents: string[];
  projectSightEquivalents: string[];
}

interface SyncStatus {
  system: 'trimble_connect' | 'projectsight';
  isConnected: boolean;
  projectName?: string;
  projectId?: string;
  usersSynced: number;
  conflictCount: number;
  lastSyncedAt?: string;
  autoSyncEnabled: boolean;
}

// Notification interfaces
interface NotificationEvent {
  id: string;
  name: string;
  description: string;
  emailEnabled: boolean;
  inAppEnabled: boolean;
}

interface DigestSettings {
  frequency: 'daily' | 'weekly' | 'monthly' | 'never';
  time: string;
  dayOfWeek?: string;
  dayOfMonth?: number;
}

// Tag interfaces

interface InheritedTag {
  id: string;
  name: string;
  color: string;
  category: TagCategory;
  description?: string;
  usageCount: number;
  isEnabledForProject: boolean; // Can disable inherited tags
}

interface ProjectSpecificTag {
  id: string;
  name: string;
  color: string;
  category: TagCategory;
  description?: string;
  usageCount: number;
  createdAt: string;
  createdBy: string;
}

// Mock project interface - in production, this would come from the facade
interface Project {
  // Basic Info
  id: string;
  name: string;
  prefix?: string;
  sequence?: string;
  suffix?: string;
  number?: string;
  company?: string;
  projectPhoto?: string;
  startDate: string;
  endDate?: string;

  // Project Identification
  location: string;
  locationRegion?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  description: string;
  projectType?: string;
  generalContractor?: string;
  buildingType?: string;
  status?: string;
  priority?: string;
  tags?: string[];

  // Materials & Budget
  primaryMaterial?: string;
  materialType: string;
  budget: number;
  teamSize?: number;
  estimatedCompletion: string;
  actualCompletion?: string;

  // Display/UI
  color?: string;

  // Key Contacts
  foreman?: string;
  projectManager?: string;
  architect?: string;
  constructionManager?: string;
  superintendent?: string;
  fieldEngineer?: string;

  // Customer Information
  customerContactPerson?: string;
  customerEmail?: string;
  customerPhone?: string;

  // Shipping Details
  shippingStreetAddress?: string;
  shippingCity?: string;
  shippingProvinceState?: string;
  shippingPostalCode?: string;
  shippingCountry?: string;
  shippingContactPerson?: string;
  shippingContactPhone?: string;
  shippingSpecialInstructions?: string;

  // Additional Notes
  notes?: string;

  // External System Integration
  projectSightLinked?: boolean;
  projectSightProjectName?: string;
  projectSightProjectId?: string;
  projectSightPortfolio?: string;
  trimbleConnectLinked?: boolean;
  trimbleConnectProjectName?: string;
  trimbleConnectProjectId?: string;
  autoSyncAccess?: boolean;
}

@Component({
  selector: 'fabui-project-settings',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcTextInputComponent,
    MiniSidenavComponent,
    ProjectSettingsHeaderComponent,
    GeneralSectionComponent,
    LocationSectionComponent,
    KeyContactsSectionComponent,
    IntegrationsSectionComponent,
    TagsSectionComponent,
    NotificationsSectionComponent,
    MoreDetailsSectionComponent,
  ],
  templateUrl: './project-settings.component.html',
  styleUrls: ['./project-settings.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectSettingsComponent implements OnInit, OnDestroy {
  // Inject services
  private tagStandardsService = inject(TagStandardsService);
  private elementRef = inject(ElementRef);
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);
  private dataAccessFacade = inject(DataAccessFacade);
  private toastService = inject(MepToastService);
  private featureVisibility = inject(FeatureVisibilityService);

  // Input: Project data from parent (optional - for embedded use)
  projectInput = input<ProjectModel>();

  // Signal for loading state when used as standalone page
  loading = signal(false);
  error = signal<string | null>(null);

  // Click outside handler for tag suggestions dropdown
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;

    // Handle tag autocomplete
    const autocomplete = this.elementRef.nativeElement.querySelector('.tag-autocomplete');
    if (autocomplete && !autocomplete.contains(target)) {
      this.showTagSuggestions.set(false);
    }

    // Handle digest frequency dropdown - only close if clicking outside
    const digestDropdown = this.elementRef.nativeElement.querySelector('.custom-dropdown');
    const clickedInside = digestDropdown && digestDropdown.contains(target);
    const clickedTrigger = target.closest('.filter-dropdown-trigger');

    if (!clickedInside && !clickedTrigger && this.showDigestFrequencyDropdown()) {
      this.showDigestFrequencyDropdown.set(false);
    }
  }

  // Expose TagType enum to template
  TagType = TagType;

  // Navigation state
  activeSection = signal<SettingsSection>('general');

  // Contact autocomplete signals
  savedContacts = signal<SavedContact[]>([]);
  showGCDropdown = signal(false);
  showPMDropdown = signal(false);
  showForemanDropdown = signal(false);
  showArchitectDropdown = signal(false);
  showCMDropdown = signal(false);
  showSuperintendentDropdown = signal(false);
  showEngineerDropdown = signal(false);

  // Check if this is being used as a standalone page (not embedded)
  isStandalonePage = computed(() => {
    const id = this.activatedRoute.snapshot.paramMap.get('id');
    return !!id && !this.projectInput();
  });

  // Project color options - shared palette
  projectColors = PROJECT_COLOR_PALETTE;

  // Navigation items
  readonly showProjectSettingsGeneral = this.featureVisibility.isVisible('projectSettingsGeneral');
  readonly showProjectSettingsLocation = this.featureVisibility.isVisible('projectSettingsLocation');
  readonly showProjectSettingsKeyContacts = this.featureVisibility.isVisible('projectSettingsKeyContacts');
  readonly showProjectSettingsTags = this.featureVisibility.isVisible('projectSettingsTags');
  readonly showProjectSettingsMoreDetails = this.featureVisibility.isVisible('projectSettingsMoreDetails');
  readonly showProjectSettingsNotifications = this.featureVisibility.isVisible('projectSettingsNotifications');
  readonly showProjectSettingsDangerZone = this.featureVisibility.isVisible('projectSettingsDangerZone');
  readonly showProjectSettingsIntegrations = this.featureVisibility.isVisible('projectSettingsIntegrations');
  readonly navItems = computed<NavItem[]>(() => [
    {
      id: 'project-details',
      label: 'Project Details',
      icon: 'folder_project',
      children: [
        ...(this.showProjectSettingsGeneral() ? [{ id: 'general', label: 'Basics', icon: '' }] : []),
        ...(this.showProjectSettingsLocation() ? [{ id: 'location', label: 'Site Address', icon: '' }] : []),
        ...(this.showProjectSettingsKeyContacts() ? [{ id: 'key-contacts', label: 'Key Contacts', icon: '' }] : []),
        ...(this.showProjectSettingsIntegrations() ? [{ id: 'integrations', label: 'Integrations', icon: '' }] : []),
        ...(this.showProjectSettingsTags() ? [{ id: 'tags', label: 'Tags', icon: '' }] : []),
      ],
    },
    {
      id: 'advanced',
      label: 'Advanced',
      icon: 'settings',
      children: [
        ...(this.showProjectSettingsMoreDetails() ? [{ id: 'more-details', label: 'More Details', icon: '' }] : []),
        ...(this.showProjectSettingsNotifications() ? [{ id: 'notifications', label: 'Notifications', icon: '' }] : []),
        ...(this.showProjectSettingsDangerZone() ? [{ id: 'danger-zone', label: 'Danger Zone', icon: '' }] : []),
      ],
    },
  ]);

  // Internal project state - writable signal
  private _projectState = signal<Partial<Project>>({
    id: 'proj-123',
    name: 'Downtown Office Complex',
    prefix: 'DOC',
    sequence: '2024',
    suffix: '001',
    number: 'DOC-2024-001',
    company: 'Trimble Inc.',
    startDate: '2024-01-15',
    endDate: '2024-12-31',
    location: 'New York, NY',
    locationRegion: 'north-america',
    addressLine1: '123 Main Street',
    addressLine2: 'Suite 400',
    city: 'New York',
    state: 'NY',
    postalCode: '10001',
    description: 'Multi-story office building construction project',
    projectType: 'commercial',
    generalContractor: 'Turner Construction Company',
    color: '#0e416c', // Trimble Blue
    buildingType: 'Commercial',
    primaryMaterial: 'Steel',
    materialType: 'steel',
    budget: 5000000,
    estimatedCompletion: '2024-12-31',
    projectSightLinked: true,
    projectSightProjectName: 'Downtown Office Complex',
    projectSightProjectId: 'PS-2024-001',
    projectSightPortfolio: 'portfolio-1',
    trimbleConnectLinked: true,
    trimbleConnectProjectName: 'Downtown Office Complex',
    trimbleConnectProjectId: 'TC-2024-001',
    autoSyncAccess: true,
    tags: ['Commercial', 'New Construction', 'Steel', 'High Priority', 'LEED Certified'],
  });

  // Store original state for revert functionality
  private _originalProjectState = signal<Partial<Project>>({ ...this._projectState() });

  // Initialize project state from input
  constructor() {
    // Subscribe to projects from the facade (for standalone page use)
    this.dataAccessFacade.projects$.pipe(takeUntilDestroyed()).subscribe((projects) => {
      // Only load from facade if we don't have a projectInput
      if (!this.projectInput() && projects && projects.length > 0) {
        const id = this.activatedRoute.snapshot.paramMap.get('id');
        if (id) {
          const matchedProject = projects.find((p) => p.id === id);
          if (matchedProject) {
            const projectData = this.toSettingsFormShape(matchedProject);
            this._projectState.set(projectData);
            this._originalProjectState.set({ ...projectData }); // Store original state
            this.loading.set(false);
          } else {
            this.error.set('Project not found');
            this.loading.set(false);
          }
        }
      }
    });

    // Handle input changes (for embedded use)
    effect(() => {
      const inputProject = this.projectInput();
      if (inputProject) {
        const projectData = this.toSettingsFormShape(inputProject);
        this._projectState.set(projectData);
        this._originalProjectState.set({ ...projectData }); // Store original state
      }
    });
  }

  /**
   * Adapt a canonical (nested) project from the facade into the flat shape used by the settings
   * form and its child sections. The settings UI still models Trimble Connect as separate flat
   * `trimbleConnectProjectId` / `trimbleConnectProjectName` fields, so we project the nested
   * `trimbleConnect.projectId` onto those keys on load.
   */
  private toSettingsFormShape(source: ProjectModel): Partial<Project> {
    const tcId = source.trimbleConnect?.projectId ?? undefined;
    const flat: Partial<Project> = {
      ...(source as unknown as Partial<Project>),
      trimbleConnectLinked: !!tcId,
      trimbleConnectProjectId: tcId,
      trimbleConnectProjectName: source.trimbleConnect?.projectId ? (source.name ?? undefined) : undefined,
    };
    return flat;
  }

  // Mobile viewport detection (for full-width buttons on mobile)
  isMobileViewport = signal<boolean>(false);
  private mediaQuery: MediaQueryList | null = null;
  private mediaQueryHandler: ((e: MediaQueryListEvent) => void) | null = null;

  ngOnInit(): void {
    this.initMobileDetection();
    // Load saved contacts for autocomplete
    this.loadSavedContacts();

    // Check if this is being used as a standalone page (has id in route)
    const id = this.activatedRoute.snapshot.paramMap.get('id');
    if (id && !this.projectInput()) {
      // Standalone mode - load project from data access
      this.loading.set(true);
      this.dataAccessFacade.getProjects(); // Trigger loading of projects
    }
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

  // Public readonly computed for template
  project = computed(() => this._projectState());

  // Validation errors
  validationErrors = signal<Record<string, string>>({});
  hasUnsavedChanges = computed(
    () => JSON.stringify(this._projectState()) !== JSON.stringify(this._originalProjectState())
  );

  // Delete project confirmation state
  showDeleteConfirmation = signal(false);
  deleteConfirmationInput = signal('');
  expectedDeleteConfirmation = computed(() => {
    const projectName = this.project().name?.trim();
    return projectName ? `DELETE ${projectName}` : 'DELETE PROJECT';
  });
  canConfirmDelete = computed(() => this.deleteConfirmationInput().trim() === this.expectedDeleteConfirmation());

  // Role Mapping Configuration (Corsa role → equivalent roles in external systems)
  roleMappings: RoleMapping[] = [
    {
      corsaRole: 'Project Manager',
      connectEquivalents: ['Owner', 'Editor'],
      projectSightEquivalents: ['Administrator', 'Manager'],
    },
    {
      corsaRole: 'Site Supervisor',
      connectEquivalents: ['Editor'],
      projectSightEquivalents: ['Manager'],
    },
    {
      corsaRole: 'Engineer',
      connectEquivalents: ['Editor'],
      projectSightEquivalents: ['Member', 'Manager'],
    },
    {
      corsaRole: 'Field Worker',
      connectEquivalents: ['Viewer'],
      projectSightEquivalents: ['Member', 'Guest'],
    },
    {
      corsaRole: 'Quality Inspector',
      connectEquivalents: ['Editor', 'Viewer'],
      projectSightEquivalents: ['Member'],
    },
  ];

  // Sync Status for external systems
  syncStatuses = signal<SyncStatus[]>([
    {
      system: 'trimble_connect',
      isConnected: true,
      projectName: 'Downtown Office Complex',
      projectId: 'TC-2024-001',
      usersSynced: 5,
      conflictCount: 2,
      lastSyncedAt: '2024-11-27T14:30:00',
      autoSyncEnabled: true,
    },
    {
      system: 'projectsight',
      isConnected: true,
      projectName: 'Downtown Office Complex',
      projectId: 'PS-2024-001',
      usersSynced: 6,
      conflictCount: 0,
      lastSyncedAt: '2024-11-27T15:00:00',
      autoSyncEnabled: true,
    },
  ]);

  // Team & Access data
  users = signal<User[]>([
    {
      id: 'user-1',
      name: 'John Doe',
      email: 'john.doe@example.com',
      role: 'Project Manager',
      licenseType: 'Office/Manager',
      status: 'active',
      lastActive: '2024-11-27',
      conflictStatus: 'conflict',
      externalRoles: [
        {
          system: 'trimble_connect',
          role: 'Viewer',
          isEquivalent: false,
          expectedRole: 'Owner/Editor',
          lastSynced: '2024-11-27T14:30:00',
        },
        { system: 'projectsight', role: 'Administrator', isEquivalent: true, lastSynced: '2024-11-27T15:00:00' },
      ],
    },
    {
      id: 'user-2',
      name: 'Sarah Johnson',
      email: 'sarah.johnson@example.com',
      role: 'Site Supervisor',
      licenseType: 'Field/Foreman',
      status: 'active',
      lastActive: '2024-11-26',
      conflictStatus: 'synced',
      externalRoles: [
        { system: 'trimble_connect', role: 'Editor', isEquivalent: true, lastSynced: '2024-11-27T14:30:00' },
        { system: 'projectsight', role: 'Manager', isEquivalent: true, lastSynced: '2024-11-27T15:00:00' },
      ],
    },
    {
      id: 'user-3',
      name: 'Mike Wilson',
      email: 'mike.wilson@example.com',
      role: 'Field Worker',
      licenseType: 'Field/Craftsman',
      status: 'pending',
      lastActive: '2024-11-20',
      conflictStatus: 'corsa-only',
      // No external roles - Corsa only user
    },
    {
      id: 'user-4',
      name: 'Emily Chen',
      email: 'emily.chen@example.com',
      role: 'Engineer',
      licenseType: 'Office/Engineer',
      status: 'active',
      lastActive: '2024-11-27',
      conflictStatus: 'conflict',
      externalRoles: [
        {
          system: 'trimble_connect',
          role: 'Viewer',
          isEquivalent: false,
          expectedRole: 'Editor',
          lastSynced: '2024-11-27T14:30:00',
        },
        { system: 'projectsight', role: 'Member', isEquivalent: true, lastSynced: '2024-11-27T15:00:00' },
      ],
    },
    {
      id: 'user-5',
      name: 'David Martinez',
      email: 'david.martinez@example.com',
      role: 'Quality Inspector',
      licenseType: 'Field/Inspector',
      status: 'active',
      lastActive: '2024-10-15',
      conflictStatus: 'synced',
      externalRoles: [
        { system: 'trimble_connect', role: 'Viewer', isEquivalent: true, lastSynced: '2024-11-27T14:30:00' },
        { system: 'projectsight', role: 'Member', isEquivalent: true, lastSynced: '2024-11-27T15:00:00' },
      ],
    },
  ]);

  userSearchQuery = signal<string>('');
  userFilterMode = signal<'all' | 'conflicts' | 'synced' | 'corsa-only'>('all');
  selectedUserForResolution = signal<User | null>(null);
  showConflictModal = signal(false);

  filteredUsers = computed(() => {
    let users = this.users();
    const query = this.userSearchQuery().toLowerCase();
    const filterMode = this.userFilterMode();

    // Apply search filter
    if (query) {
      users = users.filter(
        (user) =>
          user.name.toLowerCase().includes(query) ||
          user.email.toLowerCase().includes(query) ||
          user.role.toLowerCase().includes(query)
      );
    }

    // Apply conflict filter
    if (filterMode !== 'all') {
      users = users.filter((user) => {
        switch (filterMode) {
          case 'conflicts':
            return user.conflictStatus === 'conflict';
          case 'synced':
            return user.conflictStatus === 'synced';
          case 'corsa-only':
            return user.conflictStatus === 'corsa-only';
          default:
            return true;
        }
      });
    }

    return users;
  });

  activeUsersCount = computed(() => this.users().filter((u) => u.status === 'active').length);

  usersCount = computed(() => this.users().length);

  conflictCount = computed(() => this.users().filter((u) => u.conflictStatus === 'conflict').length);

  totalConflicts = computed(() => {
    return this.syncStatuses().reduce((sum, s) => sum + s.conflictCount, 0);
  });

  usersWithConflicts = computed(() => this.users().filter((u) => u.conflictStatus === 'conflict'));

  // Notification data
  notificationEvents = signal<NotificationEvent[]>([
    {
      id: 'event-1',
      name: 'Project Status Change',
      description: 'When project status is updated',
      emailEnabled: true,
      inAppEnabled: true,
    },
    {
      id: 'event-2',
      name: 'New Team Member Added',
      description: 'When someone joins the project',
      emailEnabled: true,
      inAppEnabled: false,
    },
    {
      id: 'event-3',
      name: 'Document Uploaded',
      description: 'When a new document is added',
      emailEnabled: false,
      inAppEnabled: true,
    },
    {
      id: 'event-4',
      name: 'Budget Threshold Reached',
      description: 'When project exceeds budget threshold',
      emailEnabled: true,
      inAppEnabled: true,
    },
  ]);

  digestSettings = signal<DigestSettings>({
    frequency: 'daily',
    time: '09:00',
    dayOfWeek: undefined,
  });

  // Tag data
  // Inherited tags from global settings
  inheritedTags = signal<InheritedTag[]>([
    // Priority tags
    {
      id: 'gt-1',
      name: 'Urgent',
      color: '#da212c',
      category: StandardTagCategory.Priority,
      description: 'Requires immediate attention',
      usageCount: 5,
      isEnabledForProject: true,
    },
    {
      id: 'gt-2',
      name: 'High',
      color: '#e87722',
      category: StandardTagCategory.Priority,
      description: 'High priority',
      usageCount: 12,
      isEnabledForProject: true,
    },
    {
      id: 'gt-3',
      name: 'Normal',
      color: '#0063a3',
      category: StandardTagCategory.Priority,
      description: 'Normal priority',
      usageCount: 34,
      isEnabledForProject: true,
    },
    {
      id: 'gt-4',
      name: 'Low',
      color: '#6a6e79',
      category: StandardTagCategory.Priority,
      description: 'Low priority',
      usageCount: 8,
      isEnabledForProject: false,
    },
    // Status tags
    {
      id: 'gt-5',
      name: 'Active',
      color: '#1e8a44',
      category: StandardTagCategory.Status,
      description: 'Currently active',
      usageCount: 28,
      isEnabledForProject: true,
    },
    {
      id: 'gt-6',
      name: 'Paused',
      color: '#fbad26',
      category: StandardTagCategory.Status,
      description: 'Temporarily paused',
      usageCount: 3,
      isEnabledForProject: true,
    },
    {
      id: 'gt-7',
      name: 'Completed',
      color: '#6a6e79',
      category: StandardTagCategory.Status,
      description: 'Work completed',
      usageCount: 15,
      isEnabledForProject: true,
    },
    // Material tags
    {
      id: 'gt-8',
      name: 'Steel',
      color: '#6a6e79',
      category: StandardTagCategory.Material,
      description: 'Steel fabrication',
      usageCount: 45,
      isEnabledForProject: true,
    },
    {
      id: 'gt-9',
      name: 'Aluminum',
      color: '#6a6e79',
      category: StandardTagCategory.Material,
      description: 'Aluminum fabrication',
      usageCount: 22,
      isEnabledForProject: true,
    },
    {
      id: 'gt-10',
      name: 'Copper',
      color: '#e87722',
      category: StandardTagCategory.Material,
      description: 'Copper fabrication',
      usageCount: 0,
      isEnabledForProject: false,
    },
    // Phase tags
    {
      id: 'gt-11',
      name: 'Design',
      color: '#0063a3',
      category: StandardTagCategory.Phase,
      description: 'Design phase',
      usageCount: 10,
      isEnabledForProject: true,
    },
    {
      id: 'gt-12',
      name: 'Fabrication',
      color: '#fbad26',
      category: StandardTagCategory.Phase,
      description: 'Fabrication phase',
      usageCount: 18,
      isEnabledForProject: true,
    },
    {
      id: 'gt-13',
      name: 'Installation',
      color: '#1e8a44',
      category: StandardTagCategory.Phase,
      description: 'Installation phase',
      usageCount: 7,
      isEnabledForProject: true,
    },
  ]);

  // Project-specific tags (created for this project only)
  projectSpecificTags = signal<ProjectSpecificTag[]>([
    {
      id: 'pt-1',
      name: 'Phase 1 MEP',
      color: '#0063a3',
      category: StandardTagCategory.Custom,
      description: 'Mechanical, Electrical, Plumbing first phase',
      usageCount: 5,
      createdAt: '2024-11-15',
      createdBy: 'John Doe',
    },
    {
      id: 'pt-2',
      name: 'Client Review',
      color: '#fbad26',
      category: StandardTagCategory.Status,
      description: 'Items pending client approval',
      usageCount: 12,
      createdAt: '2024-11-20',
      createdBy: 'Sarah Johnson',
    },
    {
      id: 'pt-3',
      name: 'Building A',
      color: '#1e8a44',
      category: StandardTagCategory.Location,
      description: 'Items for Building A',
      usageCount: 28,
      createdAt: '2024-11-22',
      createdBy: 'John Doe',
    },
  ]);

  tagSearchQuery = signal<string>('');
  tagCategoryFilter = signal<TagCategory | 'all'>('all');
  showCreateTagModal = signal(false);

  // Simplified tags - just string identifiers
  newTagInput = signal<string>('');
  showTagSuggestions = signal(false);
  highlightedSuggestionIndex = signal(0);

  // Available tags pool (in production, this would come from an API)
  availableTags = signal<string[]>([
    'Commercial',
    'Residential',
    'Industrial',
    'Healthcare',
    'Education',
    'Retail',
    'Hospitality',
    'Mixed-Use',
    'Renovation',
    'New Construction',
    'LEED Certified',
    'Green Building',
    'High Priority',
    'Rush',
    'On Hold',
    'Phase 1',
    'Phase 2',
    'Phase 3',
    'Structural',
    'MEP',
    'Architectural',
    'Interior',
    'Exterior',
    'Foundation',
    'Roofing',
    'HVAC',
    'Electrical',
    'Plumbing',
    'Fire Protection',
    'Steel',
    'Concrete',
    'Wood Frame',
  ]);

  // Filter available tags based on search input (excluding already added tags)
  filteredAvailableTags = computed(() => {
    const query = this.newTagInput().toLowerCase().trim();
    if (!query) return [];

    const currentTags = this.project().tags || [];
    return this.availableTags()
      .filter((tag) => tag.toLowerCase().includes(query) && !currentTags.includes(tag))
      .slice(0, 8); // Limit to 8 suggestions
  });

  // Check if the exact input already exists in available tags
  tagExistsInAvailable = computed(() => {
    const query = this.newTagInput().toLowerCase().trim();
    const currentTags = this.project().tags || [];
    return (
      this.availableTags().some((tag) => tag.toLowerCase() === query) ||
      currentTags.some((tag) => tag.toLowerCase() === query)
    );
  });
  showCategoryDropdown = signal(false);
  showDigestFrequencyDropdown = signal(false);

  tagCategories: TagCategory[] = [
    StandardTagCategory.Priority,
    StandardTagCategory.Status,
    StandardTagCategory.Type,
    StandardTagCategory.Department,
    StandardTagCategory.Material,
    StandardTagCategory.Location,
    StandardTagCategory.Phase,
    StandardTagCategory.Custom,
  ];

  // Computed: enabled inherited tags count
  enabledInheritedTagsCount = computed(() => this.inheritedTags().filter((t) => t.isEnabledForProject).length);

  // Computed: total tag usage in project
  totalTagUsage = computed(() => {
    const inheritedUsage = this.inheritedTags()
      .filter((t) => t.isEnabledForProject)
      .reduce((sum, t) => sum + t.usageCount, 0);
    const projectUsage = this.projectSpecificTags().reduce((sum, t) => sum + t.usageCount, 0);
    return inheritedUsage + projectUsage;
  });

  // Computed: filtered inherited tags
  filteredInheritedTags = computed(() => {
    let tags = this.inheritedTags();
    const query = this.tagSearchQuery().toLowerCase();
    const category = this.tagCategoryFilter();

    if (query) {
      tags = tags.filter((t) => t.name.toLowerCase().includes(query) || t.description?.toLowerCase().includes(query));
    }
    if (category !== 'all') {
      tags = tags.filter((t) => t.category === category);
    }
    return tags;
  });

  // Computed: filtered project-specific tags
  filteredProjectTags = computed(() => {
    let tags = this.projectSpecificTags();
    const query = this.tagSearchQuery().toLowerCase();
    const category = this.tagCategoryFilter();

    if (query) {
      tags = tags.filter((t) => t.name.toLowerCase().includes(query) || t.description?.toLowerCase().includes(query));
    }
    if (category !== 'all') {
      tags = tags.filter((t) => t.category === category);
    }
    return tags;
  });

  // Grouped inherited tags by category
  groupedInheritedTags = computed(() => {
    const tags = this.filteredInheritedTags();
    const groups: { category: TagCategory; tags: InheritedTag[] }[] = [];

    this.tagCategories.forEach((category) => {
      const categoryTags = tags.filter((t) => t.category === category);
      if (categoryTags.length > 0) {
        groups.push({ category, tags: categoryTags });
      }
    });

    return groups;
  });

  // Select options
  locationOptions: SelectOption[] = [
    { value: '', label: 'Please select' },
    { value: 'north-america', label: 'North America' },
    { value: 'europe', label: 'Europe' },
    { value: 'asia', label: 'Asia' },
    { value: 'australia', label: 'Australia' },
  ];

  projectTypeSelectOptions: SelectOption[] = [
    { value: '', label: 'Please select' },
    { value: 'residential', label: 'Residential' },
    { value: 'commercial', label: 'Commercial' },
    { value: 'industrial', label: 'Industrial' },
    { value: 'infrastructure', label: 'Infrastructure' },
  ];

  buildingTypeOptions: SelectOption[] = [
    { value: '', label: 'Please select' },
    { value: 'Commercial', label: 'Commercial' },
    { value: 'Industrial', label: 'Industrial' },
    { value: 'Residential', label: 'Residential' },
    { value: 'Infrastructure', label: 'Infrastructure' },
  ];

  materialTypeOptions: SelectOption[] = [
    { value: '', label: 'Please select' },
    { value: 'steel', label: 'Steel' },
    { value: 'piping', label: 'Piping' },
    { value: 'mechanical', label: 'Mechanical' },
    { value: 'mixed', label: 'Mixed' },
  ];

  primaryMaterialOptions: SelectOption[] = [
    { value: '', label: 'Select material' },
    { value: 'steel', label: 'Steel' },
    { value: 'concrete', label: 'Concrete' },
    { value: 'aluminum', label: 'Aluminum' },
    { value: 'composite', label: 'Composite' },
  ];

  statusOptions: SelectOption[] = [
    { value: ProjectStatus.Active, label: 'Active' },
    { value: ProjectStatus.OnHold, label: 'On Hold' },
    { value: ProjectStatus.Completed, label: 'Completed' },
  ];

  priorityOptions: SelectOption[] = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'critical', label: 'Critical' },
  ];

  countryOptions: SelectOption[] = [
    { value: 'Canada', label: 'Canada' },
    { value: 'USA', label: 'United States' },
    { value: 'Mexico', label: 'Mexico' },
  ];

  projectSightOptions: SelectOption[] = [
    { value: '', label: 'Please select' },
    { value: 'portfolio-1', label: 'Portfolio 1' },
    { value: 'portfolio-2', label: 'Portfolio 2' },
    { value: 'portfolio-3', label: 'Portfolio 3' },
  ];

  // Computed project number
  projectNumber = computed(() => {
    const proj = this.project();
    const parts = [proj.prefix || '', proj.sequence || '', proj.suffix || ''].filter((part) => part.trim() !== '');
    return parts.length > 0 ? parts.join('-') : '';
  });

  setActiveSection(section: string): void {
    const hiddenSectionByFlag: Partial<Record<SettingsSection, boolean>> = {
      general: !this.showProjectSettingsGeneral(),
      location: !this.showProjectSettingsLocation(),
      'key-contacts': !this.showProjectSettingsKeyContacts(),
      integrations: !this.showProjectSettingsIntegrations(),
      tags: !this.showProjectSettingsTags(),
      'more-details': !this.showProjectSettingsMoreDetails(),
      notifications: !this.showProjectSettingsNotifications(),
      'danger-zone': !this.showProjectSettingsDangerZone(),
    };
    if (hiddenSectionByFlag[section as SettingsSection]) {
      this.activeSection.set('general');
      return;
    }
    this.activeSection.set(section as SettingsSection);
  }

  onBackToProject(): void {
    // Check if we can go back in browser history
    // If the user came from projects list (via card settings icon), go back there
    // Otherwise, navigate to project details

    // Use window.history.length to check if there's history to go back to
    if (window.history.length > 1) {
      // Go back to previous page (could be projects list or project details)
      window.history.back();
    } else {
      // Fallback: navigate to projects list if no history
      this.router.navigate(['/projects']);
    }
  }

  isActive(section: SettingsSection): boolean {
    return this.activeSection() === section;
  }

  getUserStatusColor(status: string): string {
    switch (status) {
      case 'active':
        return 'success';
      case 'pending':
        return 'secondary';
      case 'inactive':
        return 'tertiary';
      default:
        return 'tertiary';
    }
  }

  formatDate = formatDateCompact;

  onInviteUser(): void {
    // TODO: Implement invite user
  }

  onEditUser(_user: User): void {
    // TODO: Implement edit user
  }

  onResendInvite(_user: User): void {
    // TODO: Implement resend invite
  }

  onDeactivateUser(_user: User): void {
    // TODO: Implement deactivate user
  }

  // Conflict Resolution Methods
  openConflictResolution(user: User): void {
    this.selectedUserForResolution.set(user);
    this.showConflictModal.set(true);
  }

  closeConflictModal(): void {
    this.selectedUserForResolution.set(null);
    this.showConflictModal.set(false);
  }

  resolveConflict(user: User, resolution: 'use-corsa' | 'use-connect' | 'use-projectsight' | 'acknowledge'): void {
    // In production, this would:
    // 1. If 'use-corsa': Push Corsa role to external systems (if API available)
    // 2. If 'use-connect': Update Corsa role to match Connect equivalent
    // 3. If 'use-projectsight': Update Corsa role to match ProjectSight equivalent
    // 4. If 'acknowledge': Mark conflict as acknowledged with optional note

    // For now, simulate resolution
    const updatedUsers = this.users().map((u) => {
      if (u.id === user.id) {
        return {
          ...u,
          conflictStatus: resolution === 'acknowledge' ? ('conflict' as ConflictStatus) : ('synced' as ConflictStatus),
          conflictNote: resolution === 'acknowledge' ? 'Conflict acknowledged by admin' : undefined,
        };
      }
      return u;
    });
    this.users.set(updatedUsers);

    // Update sync status conflict counts
    if (resolution !== 'acknowledge') {
      this.updateConflictCounts();
    }

    this.closeConflictModal();
  }

  resolveAllConflicts(resolution: 'use-corsa' | 'acknowledge'): void {
    const updatedUsers = this.users().map((u) => {
      if (u.conflictStatus === 'conflict') {
        return {
          ...u,
          conflictStatus: resolution === 'acknowledge' ? ('conflict' as ConflictStatus) : ('synced' as ConflictStatus),
          conflictNote: resolution === 'acknowledge' ? 'Bulk conflict acknowledged by admin' : undefined,
        };
      }
      return u;
    });
    this.users.set(updatedUsers);

    if (resolution !== 'acknowledge') {
      this.updateConflictCounts();
    }
  }

  private updateConflictCounts(): void {
    const conflictingUsers = this.users().filter((u) => u.conflictStatus === 'conflict');

    // Count conflicts per system
    let connectConflicts = 0;
    let projectSightConflicts = 0;

    conflictingUsers.forEach((user) => {
      user.externalRoles?.forEach((ext) => {
        if (!ext.isEquivalent) {
          if (ext.system === 'trimble_connect') connectConflicts++;
          if (ext.system === 'projectsight') projectSightConflicts++;
        }
      });
    });

    const updatedStatuses = this.syncStatuses().map((s) => ({
      ...s,
      conflictCount: s.system === 'trimble_connect' ? connectConflicts : projectSightConflicts,
    }));
    this.syncStatuses.set(updatedStatuses);
  }

  syncNow(system: 'trimble_connect' | 'projectsight'): void {
    // In production, this would trigger a sync with the external system

    // Update last synced time
    const updatedStatuses = this.syncStatuses().map((s) => {
      if (s.system === system) {
        return { ...s, lastSyncedAt: new Date().toISOString() };
      }
      return s;
    });
    this.syncStatuses.set(updatedStatuses);
  }

  getSystemDisplayName(system: 'trimble_connect' | 'projectsight'): string {
    return system === 'trimble_connect' ? 'Trimble Connect' : 'ProjectSight';
  }

  getConflictStatusColor(status: ConflictStatus): string {
    switch (status) {
      case 'synced':
        return 'success';
      case 'conflict':
        return 'danger';
      case 'corsa-only':
        return 'tertiary';
      case 'pending-sync':
        return 'secondary';
      default:
        return 'tertiary';
    }
  }

  getConflictStatusLabel(status: ConflictStatus): string {
    switch (status) {
      case 'synced':
        return 'Synced';
      case 'conflict':
        return 'Conflict';
      case 'corsa-only':
        return 'Corsa Only';
      case 'pending-sync':
        return 'Pending Sync';
      default:
        return status;
    }
  }

  formatSyncTime(dateString: string | undefined): string {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  // Tag Methods
  toggleInheritedTag(tagId: string): void {
    const updatedTags = this.inheritedTags().map((tag) => {
      if (tag.id === tagId) {
        return { ...tag, isEnabledForProject: !tag.isEnabledForProject };
      }
      return tag;
    });
    this.inheritedTags.set(updatedTags);
  }

  onTagSearchInputChange(event: CustomEvent<string> | Event): void {
    this.tagSearchQuery.set(extractModusValue(event));
  }

  // Simplified tag management - receives string value from tags-section
  onNewTagInputChange(value: string): void {
    this.newTagInput.set(value || '');
    this.highlightedSuggestionIndex.set(0);
    this.showTagSuggestions.set(true);
  }

  clearTagInput(): void {
    this.newTagInput.set('');
    this.showTagSuggestions.set(false);
  }

  selectTag(tagName: string): void {
    const currentTags = this.project().tags || [];
    if (currentTags.length >= PROJECT_MAX_TAGS) {
      return;
    }
    if (!currentTags.includes(tagName)) {
      this._projectState.update((p) => ({
        ...p,
        tags: [...currentTags, tagName],
      }));
    }
    this.newTagInput.set('');
    this.showTagSuggestions.set(false);
  }

  createAndAddTag(): void {
    const tagName = this.newTagInput().trim();
    if (!tagName) return;

    const currentTags = this.project().tags || [];
    if (currentTags.length >= PROJECT_MAX_TAGS) {
      return;
    }
    if (!currentTags.includes(tagName)) {
      // Add to project
      this._projectState.update((p) => ({
        ...p,
        tags: [...currentTags, tagName],
      }));
      // Also add to available tags pool for future use
      if (!this.availableTags().includes(tagName)) {
        this.availableTags.update((tags) => [...tags, tagName]);
      }
    }
    this.newTagInput.set('');
    this.showTagSuggestions.set(false);
  }

  onTagInputEnter(): void {
    const suggestions = this.filteredAvailableTags();
    const index = this.highlightedSuggestionIndex();

    if (suggestions.length > 0 && index < suggestions.length) {
      // Select highlighted suggestion
      this.selectTag(suggestions[index]);
    } else if (!this.tagExistsInAvailable()) {
      // Create new tag
      this.createAndAddTag();
    }
  }

  onTagArrowDown(): void {
    const maxIndex = this.filteredAvailableTags().length + (this.tagExistsInAvailable() ? 0 : 1) - 1;
    this.highlightedSuggestionIndex.update((i) => Math.min(i + 1, maxIndex));
  }

  onTagArrowUp(): void {
    this.highlightedSuggestionIndex.update((i) => Math.max(i - 1, 0));
  }

  removeProjectTag(tagName: string): void {
    const currentTags = this.project().tags || [];
    this._projectState.update((p) => ({
      ...p,
      tags: currentTags.filter((t) => t !== tagName),
    }));
  }

  // Notification toggle methods
  toggleEmailNotification(eventId: string): void {
    this.notificationEvents.update((events) =>
      events.map((evt) => (evt.id === eventId ? { ...evt, emailEnabled: !evt.emailEnabled } : evt))
    );
  }

  toggleInAppNotification(eventId: string): void {
    this.notificationEvents.update((events) =>
      events.map((evt) => (evt.id === eventId ? { ...evt, inAppEnabled: !evt.inAppEnabled } : evt))
    );
  }

  toggleCategoryDropdown(): void {
    this.showCategoryDropdown.update((value) => !value);
  }

  onCategorySelect(category: TagCategory | 'all'): void {
    this.tagCategoryFilter.set(category);
    this.showCategoryDropdown.set(false);
  }

  toggleDigestFrequencyDropdown(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.showDigestFrequencyDropdown.update((value) => !value);
  }

  getDigestFrequencyLabel(): string {
    const frequency = this.digestSettings().frequency;
    return frequency.charAt(0).toUpperCase() + frequency.slice(1);
  }

  onDigestFrequencySelect(frequency: 'never' | 'daily' | 'weekly' | 'monthly'): void {
    this.digestSettings.update((settings) => ({ ...settings, frequency }));
    this.showDigestFrequencyDropdown.set(false);
  }

  onDigestTimeChange(time: string): void {
    this.digestSettings.update((settings) => ({ ...settings, time }));
  }

  onDigestDayOfWeekChange(dayOfWeek: string): void {
    this.digestSettings.update((settings) => ({ ...settings, dayOfWeek }));
  }

  onMoreDetailsChange(changes: Partial<Project>): void {
    this._projectState.update((p) => ({ ...p, ...changes }));
  }

  onCreateProjectTag(): void {
    this.showCreateTagModal.set(true);
  }

  onEditProjectTag(_tag: ProjectSpecificTag): void {
    // TODO: Implement edit project tag
  }

  onDeleteProjectTag(tag: ProjectSpecificTag): void {
    const updatedTags = this.projectSpecificTags().filter((t) => t.id !== tag.id);
    this.projectSpecificTags.set(updatedTags);
  }

  getTagColorStyle(color: string): string {
    return color;
  }

  getCategoryBadgeColor(category: TagCategory): string {
    switch (category) {
      case 'Priority':
        return 'danger';
      case 'Status':
        return 'success';
      case 'Material':
        return 'tertiary';
      case 'Phase':
        return 'primary';
      case 'Location':
        return 'secondary';
      default:
        return 'tertiary';
    }
  }

  /**
   * Get TagType from category using standards service
   */
  getTagType(category: TagCategory): TagType {
    return this.tagStandardsService.getTagTypeFromCategory(category);
  }

  /**
   * Get Modus color property from hex color value
   */
  getModusColorProp(hexColor: string): 'success' | 'primary' | 'secondary' | 'warning' | 'danger' | 'tertiary' {
    const semanticColor = this.tagStandardsService.getModusColorFromHex(hexColor);
    return semanticColor?.modusProp || 'tertiary';
  }

  // Note: Badge configuration methods removed - not available in TagStandardsService
  // If needed, implement badge configuration logic directly in this component

  /**
   * Format tag category for display
   */
  formatTagCategory(category: TagCategory): string {
    return category;
  }

  // Input change handlers
  onModusInputChange(field: keyof Project, event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this._projectState.update((proj) => ({ ...proj, [field]: value }));
    this.clearValidationError(field);
  }

  onModusTextInputChange(field: keyof Project, event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this._projectState.update((proj) => ({ ...proj, [field]: value }));
    this.clearValidationError(field);
  }

  onModusSelectChange(field: keyof Project, event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this._projectState.update((proj) => ({ ...proj, [field]: value }));
    this.clearValidationError(field);
  }

  onModusDateChange(field: keyof Project, event: CustomEvent<string> | Event): void {
    const value = extractModusDateValue(event);
    this._projectState.update((proj) => ({ ...proj, [field]: value }));
    this.clearValidationError(field);
  }

  onModusNumberChange(field: keyof Project, event: CustomEvent<number | string> | Event): void {
    const value = extractModusNumberValue(event);
    this._projectState.update((proj) => ({ ...proj, [field]: value }));
    this.clearValidationError(field);
  }

  onModusCheckboxChange(field: keyof Project, event: CustomEvent<boolean> | Event): void {
    const checked = extractModusBooleanValue(event);
    this._projectState.update((proj) => ({ ...proj, [field]: checked }));
  }

  clearValidationError(field: string): void {
    this.validationErrors.update((errors) => {
      const newErrors = { ...errors };
      delete newErrors[field];
      return newErrors;
    });
  }

  onSave(): void {
    // Validate form
    if (!this.validateForm()) {
      return;
    }

    // In production, dispatch action to save project

    // Update original state to current state after successful save
    this._originalProjectState.set({ ...this._projectState() });

    // Clear validation errors
    this.validationErrors.set({});

    this.toastService.success('Project settings saved successfully!');
  }

  onCancel(): void {
    // Revert to original state
    this._projectState.set({ ...this._originalProjectState() });

    // Clear validation errors
    this.validationErrors.set({});

    // Reset any UI state (dropdowns, warnings, etc.)
    this.showTrimbleConnectWarning.set(false);
    this.showProjectSightDisconnectWarning.set(false);
    this.showProjectSightConnectOptions.set(false);
    this.projectSightPortfolio.set('');
  }

  openDeleteConfirmation(): void {
    this.deleteConfirmationInput.set('');
    this.showDeleteConfirmation.set(true);
  }

  cancelDeleteConfirmation(): void {
    this.deleteConfirmationInput.set('');
    this.showDeleteConfirmation.set(false);
  }

  onDeleteConfirmationInputChange(event: CustomEvent<string> | Event): void {
    this.deleteConfirmationInput.set(extractModusValue(event));
  }

  confirmDeleteProject(): void {
    if (!this.canConfirmDelete() || this.hasUnsavedChanges()) {
      return;
    }

    const id = this.project().id;
    if (!id) {
      this.toastService.error('Unable to delete project. Missing project id.');
      return;
    }

    const projectToDelete = (this.projectInput() ?? ({ id } as ProjectModel)) as ProjectModel;
    this.dataAccessFacade.deleteProject(projectToDelete);
    this.cancelDeleteConfirmation();
    this.router.navigate(['/projects']);
  }

  validateForm(): boolean {
    const proj = this.project();
    const errors: Record<string, string> = {};

    if (!proj.name || proj.name.trim().length === 0) {
      errors['name'] = 'Project name is required';
    }

    if (!proj.sequence || proj.sequence.trim().length === 0) {
      errors['sequence'] = 'Sequence is required';
    }

    if (!proj.status || String(proj.status).trim().length === 0) {
      errors['status'] = 'Status is required';
    }

    if (!proj.locationRegion) {
      errors['locationRegion'] = 'Region/Location is required';
    }

    this.validationErrors.set(errors);
    return Object.keys(errors).length === 0;
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        const photoUrl = e.target?.result as string;
        this._projectState.update((proj) => ({ ...proj, projectPhoto: photoUrl }));
      };
      reader.readAsDataURL(file);
    }
  }

  onProjectColorSelect(color: string): void {
    this._projectState.update((proj) => ({ ...proj, color }));
  }

  // General Section handlers
  onGeneralSectionChange(
    data: Partial<{
      name: string;
      prefix: string;
      sequence: string;
      suffix: string;
      startDate: string;
      estimatedCompletion: string;
      projectType: string;
      status: string;
      generalContractor: string;
      description: string;
      projectPhoto?: string;
      color?: string;
    }>
  ): void {
    this._projectState.update((proj) => ({ ...proj, ...data }));
  }

  onGeneralSectionValidityChange(valid: boolean): void {
    // Track validity if needed
  }

  onPhotoSelectedFromSection(photoUrl: string): void {
    this._projectState.update((proj) => ({ ...proj, projectPhoto: photoUrl }));
  }

  // Location Section handlers
  onLocationSectionChange(
    data: Partial<{
      addressLine1: string;
      addressLine2: string;
      city: string;
      state: string;
      postalCode: string;
      country?: string;
    }>
  ): void {
    this._projectState.update((proj) => ({ ...proj, ...data }));
  }

  onLocationSectionValidityChange(valid: boolean): void {
    // Track validity if needed
  }

  // Key Contacts Section handlers
  onKeyContactsSectionChange(
    data: Partial<{
      foreman: string;
      projectManager: string;
      architect: string;
      constructionManager: string;
      superintendent: string;
      fieldEngineer: string;
    }>
  ): void {
    this._projectState.update((proj) => ({ ...proj, ...data }));
  }

  onKeyContactsSectionValidityChange(valid: boolean): void {
    // Track validity if needed
  }

  // Integration Actions
  onConnectProjectSight(): void {
    // In production, open modal to select/create ProjectSight project
  }

  onChangeProjectSightLink(): void {
    // In production, open modal to select different ProjectSight project
  }

  onDisconnectProjectSight(): void {
    // In production, confirm and disconnect
    this._projectState.update((proj) => ({
      ...proj,
      projectSightLinked: false,
      projectSightProjectName: undefined,
      projectSightProjectId: undefined,
    }));
  }

  // Integration management signals and methods
  showTrimbleConnectWarning = signal<boolean>(false);
  showProjectSightConnectOptions = signal<boolean>(false);
  showProjectSightDisconnectWarning = signal<boolean>(false);
  projectSightConnectionMode = signal<'create' | 'link'>('create');
  projectSightPortfolio = signal<string>('');

  onProjectSightModeChange(mode: 'create' | 'link'): void {
    this.projectSightConnectionMode.set(mode);
  }

  onProjectSightPortfolioChange(eventOrValue: CustomEvent<string> | Event | string): void {
    const value = typeof eventOrValue === 'string' ? eventOrValue : extractModusValue(eventOrValue);
    this.projectSightPortfolio.set(value);
  }

  onChangeTrimbleConnectProject(): void {
    // Show warning first
    this.showTrimbleConnectWarning.set(true);
  }

  onCancelTrimbleConnectChange(): void {
    // Hide warning and cancel the operation
    this.showTrimbleConnectWarning.set(false);
  }

  onConfirmTrimbleConnectChange(): void {
    // Hide warning and proceed with change
    this.showTrimbleConnectWarning.set(false);
    // In production, open modal to select different Trimble Connect project
  }

  toggleProjectSightIntegration(): void {
    const currentState = this.project().projectSightLinked;
    const optionsVisible = this.showProjectSightConnectOptions();

    if (!currentState && !optionsVisible) {
      // Turning on from disconnected - show connect options
      this.showProjectSightConnectOptions.set(true);
      this.projectSightConnectionMode.set('create'); // Reset to create mode
    } else if (currentState) {
      // Trying to disconnect from connected state - show warning
      this.showProjectSightDisconnectWarning.set(true);
    } else {
      // Just showing options but not connected yet - can cancel without warning
      this.showProjectSightConnectOptions.set(false);
      this.projectSightPortfolio.set(''); // Reset portfolio
    }
  }

  onCancelProjectSightDisconnect(): void {
    // Hide warning and keep connected
    this.showProjectSightDisconnectWarning.set(false);
  }

  onConfirmProjectSightDisconnect(): void {
    // Hide warning and disconnect
    this.showProjectSightDisconnectWarning.set(false);
    this._projectState.update((proj) => ({
      ...proj,
      projectSightLinked: false,
      projectSightProjectName: undefined,
      projectSightProjectId: undefined,
      projectSightPortfolio: undefined,
    }));
    this.showProjectSightConnectOptions.set(false);
    this.projectSightPortfolio.set(''); // Reset portfolio
  }

  onCreateNewProjectSightProject(): void {
    const portfolio = this.projectSightPortfolio();

    // In production, create new ProjectSight project
    // For now, simulate connection
    this._projectState.update((proj) => ({
      ...proj,
      projectSightLinked: true,
      projectSightProjectName: proj.name + ' (New)',
      projectSightProjectId: 'PS-' + Date.now(),
      projectSightPortfolio: portfolio || 'default-portfolio',
    }));
    this.showProjectSightConnectOptions.set(false);
    this.projectSightPortfolio.set(''); // Reset
  }

  onConnectTrimbleConnect(): void {
    // In production, open modal to select/create Trimble Connect project
  }

  onChangeTrimbleConnectLink(): void {
    // In production, open modal to select different Trimble Connect project
  }

  onDisconnectTrimbleConnect(): void {
    // In production, confirm and disconnect
    this._projectState.update((proj) => ({
      ...proj,
      trimbleConnectLinked: false,
      trimbleConnectProjectName: undefined,
      trimbleConnectProjectId: undefined,
    }));
  }

  // Contact Autocomplete Methods

  loadSavedContacts(): void {
    const saved = localStorage.getItem(STORAGE_KEYS.savedContacts);
    if (saved) {
      try {
        const contacts = JSON.parse(saved);
        // Check if old format (string[]) and migrate
        if (Array.isArray(contacts) && contacts.length > 0 && typeof contacts[0] === 'string') {
          const migrated: SavedContact[] = contacts.map((name: string) => ({
            name,
            roles: [],
            lastUsed: Date.now(),
            initials: this.generateInitials(name),
          }));
          this.savedContacts.set(migrated);
          localStorage.setItem(STORAGE_KEYS.savedContacts, JSON.stringify(migrated));
        } else {
          this.savedContacts.set(contacts);
        }
      } catch (e) {
        this.savedContacts.set([]);
      }
    } else {
      // Add sample contacts for demo/testing purposes
      const sampleContacts: SavedContact[] = [
        { name: 'ABC Construction', roles: ['gc'], lastUsed: Date.now() - 43200000, initials: 'AC' },
        { name: 'BuildRight Inc', roles: ['gc'], lastUsed: Date.now() - 129600000, initials: 'BI' },
        { name: 'John Smith', roles: ['pm'], lastUsed: Date.now() - 86400000, initials: 'JS' },
        { name: 'Sarah Johnson', roles: ['pm', 'foreman'], lastUsed: Date.now() - 172800000, initials: 'SJ' },
        { name: 'Mike Davis', roles: ['foreman'], lastUsed: Date.now() - 259200000, initials: 'MD' },
        { name: 'Emily Brown', roles: ['superintendent'], lastUsed: Date.now() - 345600000, initials: 'EB' },
        { name: 'Robert Wilson', roles: ['pm', 'superintendent'], lastUsed: Date.now() - 432000000, initials: 'RW' },
        { name: 'Lisa Anderson', roles: ['architect'], lastUsed: Date.now() - 518400000, initials: 'LA' },
      ];
      this.savedContacts.set(sampleContacts);
    }
  }

  saveContact(
    contact: string,
    role: 'gc' | 'pm' | 'foreman' | 'architect' | 'cm' | 'superintendent' | 'engineer'
  ): void {
    if (!contact || contact.trim().length === 0) {
      return;
    }

    const trimmed = contact.trim();
    const current = this.savedContacts();
    const existing = current.find((c) => c.name.toLowerCase() === trimmed.toLowerCase());

    if (existing) {
      // Update existing contact - add role if not present, update lastUsed
      if (!existing.roles.includes(role)) {
        existing.roles.push(role);
      }
      existing.lastUsed = Date.now();
      this.savedContacts.set([...current]);
    } else {
      // Add new contact
      const newContact: SavedContact = {
        name: trimmed,
        roles: [role],
        lastUsed: Date.now(),
        initials: this.generateInitials(trimmed),
      };
      this.savedContacts.set([newContact, ...current]);
    }

    // Persist to localStorage
    localStorage.setItem(STORAGE_KEYS.savedContacts, JSON.stringify(this.savedContacts()));
  }

  generateInitials = generateInitials;

  selectContact(
    role: 'gc' | 'pm' | 'foreman' | 'architect' | 'cm' | 'superintendent' | 'engineer',
    contactName: string
  ): void {
    // Update the project field based on role
    const fieldMap = {
      gc: 'generalContractor',
      pm: 'projectManager',
      foreman: 'foreman',
      architect: 'architect',
      cm: 'constructionManager',
      superintendent: 'superintendent',
      engineer: 'fieldEngineer',
    };

    const field = fieldMap[role];
    this._projectState.update((proj) => ({ ...proj, [field]: contactName }));

    // Close dropdown
    if (role === 'gc') this.showGCDropdown.set(false);
    else if (role === 'pm') this.showPMDropdown.set(false);
    else if (role === 'foreman') this.showForemanDropdown.set(false);
    else if (role === 'architect') this.showArchitectDropdown.set(false);
    else if (role === 'cm') this.showCMDropdown.set(false);
    else if (role === 'superintendent') this.showSuperintendentDropdown.set(false);
    else if (role === 'engineer') this.showEngineerDropdown.set(false);

    // Save the contact for future use with role
    this.saveContact(contactName, role);
  }

  onContactInputChange(
    role: 'gc' | 'pm' | 'foreman' | 'architect' | 'cm' | 'superintendent' | 'engineer',
    event: CustomEvent<string> | Event
  ): void {
    const value = extractModusValue(event);

    // Update project state
    const fieldMap = {
      gc: 'generalContractor',
      pm: 'projectManager',
      foreman: 'foreman',
      architect: 'architect',
      cm: 'constructionManager',
      superintendent: 'superintendent',
      engineer: 'fieldEngineer',
    };

    const field = fieldMap[role];
    this._projectState.update((proj) => ({ ...proj, [field]: value }));

    // Show/hide dropdowns
    const hasValue = value.trim().length > 0;
    if (role === 'gc') {
      this.showGCDropdown.set(hasValue);
      this.showPMDropdown.set(false);
      this.showForemanDropdown.set(false);
      this.showArchitectDropdown.set(false);
      this.showCMDropdown.set(false);
      this.showSuperintendentDropdown.set(false);
      this.showEngineerDropdown.set(false);
    } else if (role === 'pm') {
      this.showPMDropdown.set(hasValue);
      this.showGCDropdown.set(false);
      this.showForemanDropdown.set(false);
      this.showArchitectDropdown.set(false);
      this.showCMDropdown.set(false);
      this.showSuperintendentDropdown.set(false);
      this.showEngineerDropdown.set(false);
    } else if (role === 'foreman') {
      this.showForemanDropdown.set(hasValue);
      this.showGCDropdown.set(false);
      this.showPMDropdown.set(false);
      this.showArchitectDropdown.set(false);
      this.showCMDropdown.set(false);
      this.showSuperintendentDropdown.set(false);
      this.showEngineerDropdown.set(false);
    } else if (role === 'architect') {
      this.showArchitectDropdown.set(hasValue);
      this.showGCDropdown.set(false);
      this.showPMDropdown.set(false);
      this.showForemanDropdown.set(false);
      this.showCMDropdown.set(false);
      this.showSuperintendentDropdown.set(false);
      this.showEngineerDropdown.set(false);
    } else if (role === 'cm') {
      this.showCMDropdown.set(hasValue);
      this.showGCDropdown.set(false);
      this.showPMDropdown.set(false);
      this.showForemanDropdown.set(false);
      this.showArchitectDropdown.set(false);
      this.showSuperintendentDropdown.set(false);
      this.showEngineerDropdown.set(false);
    } else if (role === 'superintendent') {
      this.showSuperintendentDropdown.set(hasValue);
      this.showGCDropdown.set(false);
      this.showPMDropdown.set(false);
      this.showForemanDropdown.set(false);
      this.showArchitectDropdown.set(false);
      this.showCMDropdown.set(false);
      this.showEngineerDropdown.set(false);
    } else if (role === 'engineer') {
      this.showEngineerDropdown.set(hasValue);
      this.showGCDropdown.set(false);
      this.showPMDropdown.set(false);
      this.showForemanDropdown.set(false);
      this.showArchitectDropdown.set(false);
      this.showCMDropdown.set(false);
      this.showSuperintendentDropdown.set(false);
    }
  }

  onContactInputBlur(role: 'gc' | 'pm' | 'foreman' | 'architect' | 'cm' | 'superintendent' | 'engineer'): void {
    // Delay closing to allow click on dropdown item
    setTimeout(() => {
      if (role === 'gc') this.showGCDropdown.set(false);
      else if (role === 'pm') this.showPMDropdown.set(false);
      else if (role === 'foreman') this.showForemanDropdown.set(false);
      else if (role === 'architect') this.showArchitectDropdown.set(false);
      else if (role === 'cm') this.showCMDropdown.set(false);
      else if (role === 'superintendent') this.showSuperintendentDropdown.set(false);
      else if (role === 'engineer') this.showEngineerDropdown.set(false);
    }, 200);
  }

  toggleContactDropdown(role: 'gc' | 'pm' | 'foreman' | 'architect' | 'cm' | 'superintendent' | 'engineer'): void {
    // Show dropdown on focus if there's a value
    const proj = this.project();
    const fieldMap = {
      gc: proj.generalContractor,
      pm: proj.projectManager,
      foreman: proj.foreman,
      architect: proj.architect,
      cm: proj.constructionManager,
      superintendent: proj.superintendent,
      engineer: proj.fieldEngineer,
    };

    const value = fieldMap[role] || '';
    if (value && value.trim().length > 0) {
      if (role === 'gc') this.showGCDropdown.set(true);
      else if (role === 'pm') this.showPMDropdown.set(true);
      else if (role === 'foreman') this.showForemanDropdown.set(true);
      else if (role === 'architect') this.showArchitectDropdown.set(true);
      else if (role === 'cm') this.showCMDropdown.set(true);
      else if (role === 'superintendent') this.showSuperintendentDropdown.set(true);
      else if (role === 'engineer') this.showEngineerDropdown.set(true);
    }
  }

  getFilteredContacts(
    role: 'gc' | 'pm' | 'foreman' | 'architect' | 'cm' | 'superintendent' | 'engineer'
  ): SavedContact[] {
    const proj = this.project();
    const fieldMap = {
      gc: proj.generalContractor,
      pm: proj.projectManager,
      foreman: proj.foreman,
      architect: proj.architect,
      cm: proj.constructionManager,
      superintendent: proj.superintendent,
      engineer: proj.fieldEngineer,
    };

    const searchTerm = (fieldMap[role] || '') as string;
    let filtered = this.savedContacts();

    // Role-based filtering: prioritize contacts who have been used in this role before
    filtered = [...filtered].sort((a, b) => {
      const aHasRole = a.roles.includes(role);
      const bHasRole = b.roles.includes(role);

      if (aHasRole && !bHasRole) return -1;
      if (!aHasRole && bHasRole) return 1;

      // If both have or don't have the role, sort by most recently used
      return b.lastUsed - a.lastUsed;
    });

    // Apply search filter if there's a search term
    if (searchTerm && searchTerm.trim().length > 0) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (contact) =>
          contact.name.toLowerCase().includes(term) || (contact.email && contact.email.toLowerCase().includes(term))
      );
    }

    return filtered.slice(0, 8); // Limit to 8 results
  }
}
