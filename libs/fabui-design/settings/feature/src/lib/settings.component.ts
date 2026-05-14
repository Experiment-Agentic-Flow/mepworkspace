import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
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
import { SettingsTemplatesComponent } from './settings-templates.component';
import { SettingsTagStorybookComponent } from './settings-tag-storybook.component';
import { ThemeService, ThemePreference, STORAGE_KEYS, extractModusValue, IconModeService } from '@hcworkspace/fabui-design/shared/util';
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
    SettingsShopStructureComponent,
    SettingsRoutingRulesComponent,
    SettingsTeamMembersComponent,
    SettingsTagsComponent,
    SettingsTemplatesComponent,
    SettingsTagStorybookComponent,
  ],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent implements OnInit, OnDestroy {
  // Inject services
  private themeService = inject(ThemeService);
  private iconModeService = inject(IconModeService);
  private destroyRef = inject(DestroyRef);
  private dataAccessFacade = inject(DataAccessFacade);
  private toastService = inject(MepToastService);
  private shopStructure = inject(ShopStructureService);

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

    // Initialize viewer mode from localStorage
    const savedViewerMode = localStorage.getItem(STORAGE_KEYS.viewerMode);
    if (savedViewerMode !== null) {
      this.useIframeViewer.set(savedViewerMode === 'iframe');
    } else {
      this.useIframeViewer.set(false); // Default to tarball/bundled
    }

    this.useNewModusCssIcons.set(this.iconModeService.getMode() === 'new');
    this.iconModeService
      .observeMode()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((mode) => {
        this.useNewModusCssIcons.set(mode === 'new');
      });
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
    this.activeSection.set(sectionId);
  }

  // Navigation items (converted to NavItem format)
  navItems: NavItem[] = [
    {
      id: 'general',
      label: 'General',
      icon: 'settings',
      children: [
        { id: 'profile', label: 'Profile', icon: '' },
        { id: 'preferences', label: 'Preferences', icon: '' },
        { id: 'notifications', label: 'Notifications', icon: '' },
        { id: 'security', label: 'Security', icon: '' },
      ],
    },
    {
      id: 'shop-setup',
      label: 'Shop Setup',
      icon: 'factory',
      children: [
        { id: 'shop-structure', label: 'Shop Structure', icon: '' },
        { id: 'routing-rules', label: 'Routing Rules', icon: '' },
        { id: 'team-members', label: 'Team Members', icon: '' },
        { id: 'workflows', label: 'Workflows', icon: '' },
      ],
    },
    {
      id: 'users-roles',
      label: 'Users & Roles',
      icon: 'user_permissions',
      children: [
        { id: 'users', label: 'Users', icon: '' },
        { id: 'roles-permissions', label: 'Roles & Permissions', icon: '' },
        { id: 'permissions-matrix', label: 'Permissions Matrix', icon: '' },
        { id: 'licensing', label: 'Licensing', icon: '' },
      ],
    },
    {
      id: 'standards',
      label: 'Standards',
      icon: 'flag',
      children: [
        { id: 'tags', label: 'Tags', icon: '' },
        { id: 'tag-storybook', label: '🎨 Tag Storybook', icon: '' },
        { id: 'templates', label: 'Templates', icon: '' },
      ],
    },
    {
      id: 'integrations',
      label: 'System Integrations',
      icon: 'map_markers',
      children: [
        { id: 'cad-bim', label: 'CAD/BIM Integration', icon: '' },
        { id: 'trimble-connect', label: 'Trimble Connect', icon: '' },
        { id: 'projectsight', label: 'ProjectSight', icon: '' },
      ],
    },
    {
      id: 'ai-config',
      label: 'AI Configuration',
      icon: 'ai_stars',
      children: [
        { id: 'ai-features', label: 'AI Features', icon: '' },
        { id: 'ai-behavior', label: 'Behavior', icon: '' },
        { id: 'ai-training', label: 'Training Data', icon: '' },
        { id: 'ai-api', label: 'API Settings', icon: '' },
      ],
    },
    {
      id: 'advanced',
      label: 'Advanced',
      icon: 'tune',
      children: [{ id: 'backup-recovery', label: 'Backup & Recovery', icon: '' }],
    },
  ];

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
  useIframeViewer = signal<boolean>(false); // Default to tarball (bundled) viewer mode
  /** When true, renders Modus CSS icons (`@trimble-oss/modus-icons-css`) for mapped `modus-wc-icon` hosts. */
  useNewModusCssIcons = signal<boolean>(false);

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

  onViewerModeToggle(): void {
    const newValue = !this.useIframeViewer();
    this.useIframeViewer.set(newValue);
    localStorage.setItem(STORAGE_KEYS.viewerMode, newValue ? 'iframe' : 'tarball');
    this.toastService.info(`Switched to ${newValue ? 'federated (iframe)' : 'tarball (bundled)'} viewer`);
  }

  onIconSetModeToggle(): void {
    const next = this.iconModeService.getMode() === 'legacy' ? 'new' : 'legacy';
    this.iconModeService.setMode(next);
    this.useNewModusCssIcons.set(next === 'new');
    this.toastService.info(
      next === 'new' ? 'Using new Modus CSS icons (mapped from your accepted decisions)' : 'Using legacy Modus web component icons',
    );
  }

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
