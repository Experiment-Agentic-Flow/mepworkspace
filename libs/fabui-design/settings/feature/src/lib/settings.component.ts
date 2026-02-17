import { Component, signal, computed, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModusWcButtonComponent, ModusWcTextInputComponent, ModusWcSelectComponent, ModusWcCheckboxComponent, ModusWcSwitchComponent, ModusWcTextareaComponent, ModusWcBadgeComponent, ModusWcIconComponent, ModusWcChipComponent, ModusWcRadioComponent, ModusWcInputLabelComponent, ModusWcNumberInputComponent, ModusWcTooltipComponent } from '@hcworkspace/fabui-design/ui-components';
import { ModalComponent, TagBadgeComponent, UsageCountBadgeComponent, LabelBadgeComponent, StatusBadgeComponent, CountBadgeComponent, MiniSidenavComponent, type NavItem, MOBILE_BREAKPOINT } from '@hcworkspace/fabui-design/shared/feature';
import { ThemeService, ThemePreference, STORAGE_KEYS } from '@hcworkspace/fabui-design/shared/util';
import { DataAccessFacade } from '@hcworkspace/fabui-design/shared/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

type SettingsSection = 
  | 'profile' | 'preferences' | 'notifications' | 'security'
  | 'shop-structure' | 'team-members' | 'workflows'
  | 'users' | 'roles-permissions' | 'permissions-matrix' | 'licensing'
  | 'tags' | 'tag-storybook' | 'templates'
  | 'cad-bim' | 'trimble-connect' | 'projectsight'
  | 'ai-features' | 'ai-behavior' | 'ai-training' | 'ai-api'
  | 'advanced' | 'backup-recovery';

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

// Tags & Templates Interfaces
enum EntityType {
  Project = 'project',
  WorkPackage = 'work-package',
  Assembly = 'assembly',
  TeamMember = 'team-member',
  Equipment = 'equipment',
  Material = 'material',
  Station = 'station',
  Department = 'department',
}

enum TagCategory {
  Priority = 'Priority',
  Status = 'Status',
  Type = 'Type',
  Department = 'Department',
  Skill = 'Skill',
  Equipment = 'Equipment',
  Material = 'Material',
  Quality = 'Quality',
  Custom = 'Custom',
  // NEW: From PRD requirements
  Location = 'Location',
  Customer = 'Customer',
  Phase = 'Phase',
  Certification = 'Certification',
  WorkArea = 'Work Area',
  DeliverySchedule = 'Delivery Schedule',
  ProjectType = 'Project Type',
  MaterialType = 'Material Type',
}

enum TagType {
  UserDefined = 'User Defined', // Pills - Modus preferred
  Status = 'Status', // Modus preferred
  Priority = 'Priority', // Modus preferred
  Count = 'Count & Metric', // Modus preferred
  Department = 'Department', // Custom CSS with custom colors
  Action = 'Action', // Custom CSS (filter/action chips)
  Scope = 'Scope & Metadata', // Custom CSS
  User = 'User Avatar' // Custom CSS with avatar
}

type TagScope = 'global' | 'workshop' | 'project';

interface Tag {
  id: string;
  name: string;
  tagType?: TagType; // NEW: Visual style/implementation type
  category: TagCategory;
  color: string;
  description?: string;
  
  // Scope control
  scope: TagScope;
  workshopId?: string;  // if workshop-scoped
  projectId?: string;   // if project-scoped
  
  // Applicability - which entities can use this tag
  applicableTo: EntityType[];
  
  // Tag inheritance (for hierarchical tags)
  parentTagId?: string;
  
  // Usage tracking
  usageCount: number;
  lastUsedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  
  // Legacy compatibility
  isGlobal: boolean;  // Deprecated: use scope === 'global' instead
}

interface CategoryGroup {
  category: TagCategory;
  tags: Tag[];
}

// Advanced tag filters
interface TagFilters {
  categories?: TagCategory[];
  scope?: TagScope[];
  applicableTo?: EntityType[];
  usageRange?: { min: number; max: number };
  createdDateRange?: { start: Date; end: Date };
  createdBy?: string[];
  hasDescription?: boolean;
  orphaned?: boolean;  // usageCount = 0
}

enum TemplateType {
  WorkPackage = 'Work Package',
  Project = 'Project',
  Inspection = 'Inspection',
  Report = 'Report',
  Workflow = 'Workflow',
}

interface Template {
  id: string;
  name: string;
  type: TemplateType;
  description: string;
  usageCount: number;
  lastUsedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  fields?: TemplateField[];
}

interface TemplateField {
  id: string;
  name: string;
  type: 'text' | 'number' | 'date' | 'select' | 'checkbox';
  required: boolean;
  defaultValue?: string;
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
    TagBadgeComponent,
    UsageCountBadgeComponent,
    LabelBadgeComponent,
    StatusBadgeComponent,
    CountBadgeComponent,
    MiniSidenavComponent,
    ModusWcNumberInputComponent,
  ],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
})
export class SettingsComponent implements OnInit, OnDestroy {
  // Inject services
  private themeService = inject(ThemeService);
  private dataAccessFacade = inject(DataAccessFacade);
  private toastService = inject(MepToastService);
  
  // Mobile viewport detection (for full-width buttons on mobile)
  isMobileViewport = signal<boolean>(false);
  private mediaQuery: MediaQueryList | null = null;
  private mediaQueryHandler: ((e: MediaQueryListEvent) => void) | null = null;
  
  constructor() {
    // Initialize theme from service
    this.theme.set(this.themeService.getThemePreference());
    
    // Initialize mock data mode from localStorage
    const savedMockMode = localStorage.getItem(STORAGE_KEYS.mockDataMode);
    if (savedMockMode !== null) {
      const mockDataEnabled = savedMockMode === 'true';
      this.useMockData.set(mockDataEnabled);
      this.dataAccessFacade.setMockDataMode(mockDataEnabled);
    } else {
      // Default to mock data mode if not set
      this.useMockData.set(true);
      this.dataAccessFacade.setMockDataMode(true);
    }
    
    // Initialize viewer mode from localStorage
    const savedViewerMode = localStorage.getItem(STORAGE_KEYS.viewerMode);
    if (savedViewerMode !== null) {
      this.useIframeViewer.set(savedViewerMode === 'iframe');
    } else {
      this.useIframeViewer.set(true); // Default to federated/iframe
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
  TagCategory = TagCategory;
  TagType = TagType;
  TemplateType = TemplateType;
  EntityType = EntityType;
  
  // Navigation state
  activeSection = signal<SettingsSection>('profile');
  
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
        { id: 'security', label: 'Security', icon: '' }
      ]
    },
    {
      id: 'shop-setup',
      label: 'Shop Setup',
      icon: 'factory',
      children: [
        { id: 'shop-structure', label: 'Shop Structure', icon: '' },
        { id: 'team-members', label: 'Team Members', icon: '' },
        { id: 'workflows', label: 'Workflows', icon: '' }
      ]
    },
    {
      id: 'users-roles',
      label: 'Users & Roles',
      icon: 'user_permissions',
      children: [
        { id: 'users', label: 'Users', icon: '' },
        { id: 'roles-permissions', label: 'Roles & Permissions', icon: '' },
        { id: 'permissions-matrix', label: 'Permissions Matrix', icon: '' },
        { id: 'licensing', label: 'Licensing', icon: '' }
      ]
    },
    {
      id: 'standards',
      label: 'Standards',
      icon: 'flag',
      children: [
        { id: 'tags', label: 'Tags', icon: '' },
        { id: 'tag-storybook', label: '🎨 Tag Storybook', icon: '' },
        { id: 'templates', label: 'Templates', icon: '' }
      ]
    },
    {
      id: 'integrations',
      label: 'System Integrations',
      icon: 'map_markers',
      children: [
        { id: 'cad-bim', label: 'CAD/BIM Integration', icon: '' },
        { id: 'trimble-connect', label: 'Trimble Connect', icon: '' },
        { id: 'projectsight', label: 'ProjectSight', icon: '' }
      ]
    },
    {
      id: 'ai-config',
      label: 'AI Configuration',
      icon: 'ai_stars',
      children: [
        { id: 'ai-features', label: 'AI Features', icon: '' },
        { id: 'ai-behavior', label: 'Behavior', icon: '' },
        { id: 'ai-training', label: 'Training Data', icon: '' },
        { id: 'ai-api', label: 'API Settings', icon: '' }
      ]
    },
    {
      id: 'advanced',
      label: 'Advanced',
      icon: 'tune',
      children: [
        { id: 'backup-recovery', label: 'Backup & Recovery', icon: '' }
      ]
    }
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
  useIframeViewer = signal<boolean>(true); // Default to federated (iframe) viewer mode
  
  // Preferences dropdown options
  languageOptions = [
    { value: 'en-US', label: 'English (US)' },
    { value: 'en-GB', label: 'English (UK)' },
    { value: 'es', label: 'Spanish' },
    { value: 'fr', label: 'French' },
    { value: 'de', label: 'German' }
  ];
  
  timezoneOptions = [
    { value: 'America/New_York', label: 'Eastern Time (US & Canada)' },
    { value: 'America/Chicago', label: 'Central Time (US & Canada)' },
    { value: 'America/Denver', label: 'Mountain Time (US & Canada)' },
    { value: 'America/Los_Angeles', label: 'Pacific Time (US & Canada)' },
    { value: 'Europe/London', label: 'London' },
    { value: 'Europe/Paris', label: 'Paris' },
    { value: 'Asia/Tokyo', label: 'Tokyo' }
  ];
  
  dateFormatOptions = [
    { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
    { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
    { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
    { value: 'DD.MM.YYYY', label: 'DD.MM.YYYY' }
  ];
  
  themeOptions = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'auto', label: 'Auto' }
  ];
  
  // Project Settings Options
  sequenceFormatOptions = [
    { value: '0001', label: '0001 (4 digits)' },
    { value: '00001', label: '00001 (5 digits)' },
    { value: '001', label: '001 (3 digits)' }
  ];
  
  scopeOptions = [
    { value: 'facility', label: 'Facility' },
    { value: 'workshop', label: 'Workshop' },
    { value: 'department', label: 'Department' }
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
      departmentCount: 2
    },
    {
      id: 'ws-2',
      name: 'Assembly Workshop',
      code: 'ASW',
      status: 'active',
      location: 'Building B',
      departmentCount: 1
    }
  ]);

  departments = signal<Department[]>([
    {
      id: 'dept-1',
      workshopId: 'ws-1',
      name: 'Cutting & Drilling',
      code: 'CD',
      color: '#14b8a6', // Teal
      status: 'active',
      stationCount: 3
    },
    {
      id: 'dept-2',
      workshopId: 'ws-1',
      name: 'Welding & Finishing',
      code: 'WF',
      color: '#ef4444', // Red
      status: 'active',
      stationCount: 2
    },
    {
      id: 'dept-3',
      workshopId: 'ws-2',
      name: 'Final Assembly',
      code: 'FA',
      color: '#8b5cf6', // Purple
      status: 'active',
      stationCount: 2
    }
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
      equipmentCount: 2
    },
    {
      id: 'st-2',
      workshopId: 'ws-1',
      departmentId: 'dept-1',
      name: 'Drilling Station A',
      code: 'DR-A',
      status: 'operational',
      currentUtilization: 72,
      equipmentCount: 1
    },
    {
      id: 'st-3',
      workshopId: 'ws-1',
      departmentId: 'dept-1',
      name: 'Drilling Station B',
      code: 'DR-B',
      status: 'maintenance',
      currentUtilization: 0,
      equipmentCount: 1
    },
    {
      id: 'st-4',
      workshopId: 'ws-1',
      departmentId: 'dept-2',
      name: 'Welding Station',
      code: 'WLD-1',
      status: 'operational',
      currentUtilization: 91,
      equipmentCount: 3
    },
    {
      id: 'st-5',
      workshopId: 'ws-1',
      departmentId: 'dept-2',
      name: 'Finishing Station',
      code: 'FIN-1',
      status: 'operational',
      currentUtilization: 68,
      equipmentCount: 2
    },
    {
      id: 'st-6',
      workshopId: 'ws-2',
      departmentId: 'dept-3',
      name: 'Assembly Line 1',
      code: 'ASM-1',
      status: 'operational',
      currentUtilization: 78,
      equipmentCount: 4
    },
    {
      id: 'st-7',
      workshopId: 'ws-2',
      departmentId: 'dept-3',
      name: 'Quality Check Station',
      code: 'QC-1',
      status: 'operational',
      currentUtilization: 64,
      equipmentCount: 1
    }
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

    return ws.map(workshop => ({
      workshop,
      departments: depts
        .filter(d => d.workshopId === workshop.id)
        .map(department => ({
          department,
          stations: sts.filter(s => s.departmentId === department.id).map(station => ({
            station,
            isExpanded: false,
          })),
          isExpanded: expandedDepts.has(department.id),
        })),
      isExpanded: expandedWs.has(workshop.id),
    }));
  });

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
        { id: 'sk-3', name: 'Team Leadership', category: 'Management', level: 'advanced' }
      ],
      certifications: [
        { id: 'cert-1', name: 'CNC Operator Level 3', issuer: 'NIMS', issueDate: new Date('2022-01-15'), expiryDate: new Date('2027-01-15'), status: 'valid' },
        { id: 'cert-2', name: 'Safety Supervisor', issuer: 'OSHA', issueDate: new Date('2023-06-01'), status: 'valid' }
      ],
      availability: { isAvailable: true },
      hireDate: new Date('2019-03-10'),
      createdAt: new Date('2019-03-10'),
      updatedAt: new Date('2024-11-20')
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
        { id: 'sk-5', name: 'Blueprint Reading', category: 'Technical', level: 'intermediate' }
      ],
      certifications: [
        { id: 'cert-3', name: 'Drill Press Operator', issuer: 'Trade School', issueDate: new Date('2021-09-01'), status: 'valid' }
      ],
      availability: { isAvailable: true },
      hireDate: new Date('2020-07-15'),
      createdAt: new Date('2020-07-15'),
      updatedAt: new Date('2024-11-15')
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
        { id: 'sk-8', name: 'Welding Inspection', category: 'QA', level: 'intermediate' }
      ],
      certifications: [
        { id: 'cert-4', name: 'Certified Welder', issuer: 'AWS', issueDate: new Date('2021-03-20'), expiryDate: new Date('2026-03-20'), status: 'valid' },
        { id: 'cert-5', name: 'Advanced Welding', issuer: 'AWS', issueDate: new Date('2023-01-10'), status: 'valid' }
      ],
      availability: { isAvailable: true },
      hireDate: new Date('2018-11-05'),
      createdAt: new Date('2018-11-05'),
      updatedAt: new Date('2024-10-30')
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
        { id: 'sk-11', name: 'NDT Testing', category: 'QA', level: 'intermediate' }
      ],
      certifications: [
        { id: 'cert-6', name: 'QA Inspector Level 2', issuer: 'ASQ', issueDate: new Date('2022-05-15'), expiryDate: new Date('2027-05-15'), status: 'valid' }
      ],
      availability: { isAvailable: true },
      hireDate: new Date('2020-01-20'),
      createdAt: new Date('2020-01-20'),
      updatedAt: new Date('2024-11-25')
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
        { id: 'sk-14', name: 'Lean Manufacturing', category: 'Process Improvement', level: 'advanced' }
      ],
      certifications: [
        { id: 'cert-7', name: 'Professional Engineer', issuer: 'PE Board', issueDate: new Date('2019-08-01'), status: 'valid' },
        { id: 'cert-8', name: 'Six Sigma Green Belt', issuer: 'ASQ', issueDate: new Date('2022-11-10'), status: 'valid' }
      ],
      availability: { isAvailable: true },
      hireDate: new Date('2017-05-15'),
      createdAt: new Date('2017-05-15'),
      updatedAt: new Date('2024-11-22')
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
        { id: 'sk-17', name: 'Preventive Maintenance', category: 'Maintenance', level: 'advanced' }
      ],
      certifications: [
        { id: 'cert-9', name: 'Industrial Electrician', issuer: 'State Board', issueDate: new Date('2021-02-28'), status: 'valid' }
      ],
      availability: { isAvailable: true },
      hireDate: new Date('2019-09-01'),
      createdAt: new Date('2019-09-01'),
      updatedAt: new Date('2024-11-18')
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
        { id: 'sk-19', name: 'Hand Tools', category: 'General', level: 'intermediate' }
      ],
      certifications: [],
      availability: { isAvailable: true },
      hireDate: new Date('2024-09-15'),
      createdAt: new Date('2024-09-15'),
      updatedAt: new Date('2024-11-27')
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
        { id: 'sk-21', name: 'Production Scheduling', category: 'Planning', level: 'advanced' }
      ],
      certifications: [
        { id: 'cert-10', name: 'Production Lead', issuer: 'Industry Cert', issueDate: new Date('2021-07-01'), status: 'valid' }
      ],
      availability: { 
        isAvailable: false, 
        availableFrom: new Date('2024-12-15'),
        unavailableReason: 'Medical Leave'
      },
      hireDate: new Date('2018-03-12'),
      createdAt: new Date('2018-03-12'),
      updatedAt: new Date('2024-11-01')
    }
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
        m =>
          m.firstName.toLowerCase().includes(query) ||
          m.lastName.toLowerCase().includes(query) ||
          m.email.toLowerCase().includes(query)
      );
    }

    // Workshop filter
    if (this.selectedWorkshopFilter() !== 'all') {
      filtered = filtered.filter(m => m.workshopIds.includes(this.selectedWorkshopFilter()));
    }

    // Role filter
    if (this.roleFilter() !== 'all') {
      filtered = filtered.filter(m => m.role === this.roleFilter());
    }

    // Status filter
    if (this.statusFilter() !== 'all') {
      filtered = filtered.filter(m => m.status === this.statusFilter());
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
      department: 'Management'
    },
    {
      id: 'u-2',
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      role: 'Shop Manager',
      licenseType: 'Office/Manager',
      status: 'active',
      lastActive: new Date('2024-11-27'),
      department: 'Production'
    },
    {
      id: 'u-3',
      name: 'Bob Johnson',
      email: 'bob.johnson@example.com',
      role: 'Fabricator',
      licenseType: 'Shop',
      status: 'active',
      lastActive: new Date('2024-11-26'),
      department: 'Fabrication'
    },
    {
      id: 'u-4',
      name: 'Alice Williams',
      email: 'alice.williams@example.com',
      role: 'QA Inspector',
      licenseType: 'Shop',
      status: 'pending',
      lastActive: new Date('2024-11-25'),
      department: 'Quality'
    },
    {
      id: 'u-5',
      name: 'Charlie Brown',
      email: 'charlie.brown@example.com',
      role: 'Field Technician',
      licenseType: 'Field',
      status: 'active',
      lastActive: new Date('2024-11-27'),
      department: 'Field Operations'
    },
    {
      id: 'u-6',
      name: 'Diana Prince',
      email: 'diana.prince@example.com',
      role: 'Engineer',
      licenseType: 'Office/Manager',
      status: 'active',
      lastActive: new Date('2024-11-26'),
      department: 'Engineering'
    },
    {
      id: 'u-7',
      name: 'Frank Miller',
      email: 'frank.miller@example.com',
      role: 'Welder',
      licenseType: 'Shop',
      status: 'inactive',
      lastActive: new Date('2024-10-15'),
      department: 'Fabrication'
    },
    {
      id: 'u-8',
      name: 'Grace Lee',
      email: 'grace.lee@example.com',
      role: 'Estimator',
      licenseType: 'Office/Manager',
      status: 'pending',
      lastActive: new Date('2024-11-20'),
      department: 'Sales'
    }
  ]);

  roles = signal<Role[]>([
    {
      id: 'r-1',
      name: 'Project Manager',
      description: 'Full project oversight and management capabilities',
      userCount: 2,
      permissions: ['manage_projects', 'view_reports', 'assign_tasks', 'manage_budget', 'approve_changes']
    },
    {
      id: 'r-2',
      name: 'Shop Manager',
      description: 'Workshop operations and production management',
      userCount: 1,
      permissions: ['manage_shop', 'view_production', 'assign_work', 'manage_equipment', 'approve_materials']
    },
    {
      id: 'r-3',
      name: 'Engineer',
      description: 'Engineering design and technical oversight',
      userCount: 1,
      permissions: ['create_designs', 'review_plans', 'approve_technical', 'manage_specs']
    },
    {
      id: 'r-4',
      name: 'Fabricator',
      description: 'Execute fabrication work and update job status',
      userCount: 2,
      permissions: ['view_work', 'update_status', 'log_time', 'view_drawings']
    },
    {
      id: 'r-5',
      name: 'QA Inspector',
      description: 'Quality assurance and inspection duties',
      userCount: 1,
      permissions: ['view_work', 'approve_quality', 'create_reports', 'fail_inspection']
    },
    {
      id: 'r-6',
      name: 'Field Technician',
      description: 'Field installation and service',
      userCount: 1,
      permissions: ['view_field_work', 'update_installation', 'capture_photos', 'log_field_time']
    }
  ]);

  licenseTypes = signal<LicenseType[]>([
    {
      id: 'l-1',
      name: 'Office/Manager',
      description: 'Full office features, project management, and reporting',
      features: ['Project Management', 'Reports & Analytics', 'User Management', 'Budgeting & Estimating', 'Full System Access'],
      assigned: 5,
      total: 10
    },
    {
      id: 'l-2',
      name: 'Shop',
      description: 'Workshop operations, fabrication tracking, and quality control',
      features: ['Workshop Operations', 'Fabrication Tracking', 'Quality Control', 'Mobile Access', 'Time Logging'],
      assigned: 12,
      total: 20
    },
    {
      id: 'l-3',
      name: 'Field',
      description: 'Field installation tracking and mobile access',
      features: ['Mobile Access', 'Field Tracking', 'Installation Data', 'Photo Capture', 'Offline Mode'],
      assigned: 8,
      total: 15
    }
  ]);

  allPermissions = signal<Permission[]>([
    // Projects permissions
    { id: 'p-1', name: 'View Projects', description: 'View project list and details', category: PermissionCategory.Projects },
    { id: 'p-2', name: 'Create Projects', description: 'Create new projects', category: PermissionCategory.Projects },
    { id: 'p-3', name: 'Edit Projects', description: 'Modify project details', category: PermissionCategory.Projects },
    { id: 'p-4', name: 'Delete Projects', description: 'Delete projects', category: PermissionCategory.Projects },
    { id: 'p-5', name: 'Manage Budget', description: 'View and edit project budgets', category: PermissionCategory.Projects },
    
    // Workshop permissions
    { id: 'w-1', name: 'View Workshop', description: 'View workshop operations', category: PermissionCategory.Workshop },
    { id: 'w-2', name: 'Assign Work', description: 'Assign work to team members', category: PermissionCategory.Workshop },
    { id: 'w-3', name: 'Update Status', description: 'Update work package status', category: PermissionCategory.Workshop },
    { id: 'w-4', name: 'Approve Quality', description: 'Approve quality inspections', category: PermissionCategory.Workshop },
    { id: 'w-5', name: 'Manage Equipment', description: 'Manage workshop equipment', category: PermissionCategory.Workshop },
    
    // Reports permissions
    { id: 'rep-1', name: 'View Reports', description: 'Access reports and analytics', category: PermissionCategory.Reports },
    { id: 'rep-2', name: 'Create Reports', description: 'Create custom reports', category: PermissionCategory.Reports },
    { id: 'rep-3', name: 'Export Data', description: 'Export data to files', category: PermissionCategory.Reports },
    
    // Users permissions
    { id: 'u-1', name: 'View Users', description: 'View user list', category: PermissionCategory.Users },
    { id: 'u-2', name: 'Invite Users', description: 'Invite new users', category: PermissionCategory.Users },
    { id: 'u-3', name: 'Edit Users', description: 'Modify user details', category: PermissionCategory.Users },
    { id: 'u-4', name: 'Deactivate Users', description: 'Deactivate user accounts', category: PermissionCategory.Users },
    
    // Settings permissions
    { id: 's-1', name: 'View Settings', description: 'View system settings', category: PermissionCategory.Settings },
    { id: 's-2', name: 'Edit Settings', description: 'Modify system settings', category: PermissionCategory.Settings },
    { id: 's-3', name: 'Manage Roles', description: 'Create and edit roles', category: PermissionCategory.Settings },
    { id: 's-4', name: 'Manage Licenses', description: 'Manage license assignments', category: PermissionCategory.Settings },
  ]);

  permissionMatrix = signal<PermissionMatrix[]>([
    {
      roleId: 'r-1',
      roleName: 'Project Manager',
      permissions: {
        'p-1': true, 'p-2': true, 'p-3': true, 'p-4': true, 'p-5': true,
        'w-1': true, 'w-2': true, 'w-3': true, 'w-4': false, 'w-5': false,
        'rep-1': true, 'rep-2': true, 'rep-3': true,
        'u-1': true, 'u-2': true, 'u-3': false, 'u-4': false,
        's-1': true, 's-2': false, 's-3': false, 's-4': false
      }
    },
    {
      roleId: 'r-2',
      roleName: 'Shop Manager',
      permissions: {
        'p-1': true, 'p-2': false, 'p-3': false, 'p-4': false, 'p-5': false,
        'w-1': true, 'w-2': true, 'w-3': true, 'w-4': true, 'w-5': true,
        'rep-1': true, 'rep-2': false, 'rep-3': true,
        'u-1': true, 'u-2': false, 'u-3': false, 'u-4': false,
        's-1': true, 's-2': false, 's-3': false, 's-4': false
      }
    },
    {
      roleId: 'r-3',
      roleName: 'Engineer',
      permissions: {
        'p-1': true, 'p-2': true, 'p-3': true, 'p-4': false, 'p-5': true,
        'w-1': true, 'w-2': false, 'w-3': false, 'w-4': false, 'w-5': false,
        'rep-1': true, 'rep-2': true, 'rep-3': true,
        'u-1': false, 'u-2': false, 'u-3': false, 'u-4': false,
        's-1': false, 's-2': false, 's-3': false, 's-4': false
      }
    },
    {
      roleId: 'r-4',
      roleName: 'Fabricator',
      permissions: {
        'p-1': true, 'p-2': false, 'p-3': false, 'p-4': false, 'p-5': false,
        'w-1': true, 'w-2': false, 'w-3': true, 'w-4': false, 'w-5': false,
        'rep-1': false, 'rep-2': false, 'rep-3': false,
        'u-1': false, 'u-2': false, 'u-3': false, 'u-4': false,
        's-1': false, 's-2': false, 's-3': false, 's-4': false
      }
    },
    {
      roleId: 'r-5',
      roleName: 'QA Inspector',
      permissions: {
        'p-1': true, 'p-2': false, 'p-3': false, 'p-4': false, 'p-5': false,
        'w-1': true, 'w-2': false, 'w-3': false, 'w-4': true, 'w-5': false,
        'rep-1': true, 'rep-2': true, 'rep-3': true,
        'u-1': false, 'u-2': false, 'u-3': false, 'u-4': false,
        's-1': false, 's-2': false, 's-3': false, 's-4': false
      }
    },
    {
      roleId: 'r-6',
      roleName: 'Field Technician',
      permissions: {
        'p-1': true, 'p-2': false, 'p-3': false, 'p-4': false, 'p-5': false,
        'w-1': false, 'w-2': false, 'w-3': true, 'w-4': false, 'w-5': false,
        'rep-1': false, 'rep-2': false, 'rep-3': false,
        'u-1': false, 'u-2': false, 'u-3': false, 'u-4': false,
        's-1': false, 's-2': false, 's-3': false, 's-4': false
      }
    }
  ]);

  // User Management filters
  userSearchQuery = signal('');
  roleSearchQuery = signal('');

  filteredUsers = computed(() => {
    const query = this.userSearchQuery().toLowerCase();
    if (!query) return this.users();
    return this.users().filter(u =>
      u.name.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      u.role.toLowerCase().includes(query)
    );
  });

  filteredRoles = computed(() => {
    const query = this.roleSearchQuery().toLowerCase();
    if (!query) return this.roles();
    return this.roles().filter(r =>
      r.name.toLowerCase().includes(query) ||
      r.description.toLowerCase().includes(query)
    );
  });

  activeUsersCount = computed(() => this.users().filter(u => u.status === 'active').length);
  usersCount = computed(() => this.users().length);
  rolesCount = computed(() => this.roles().length);

  // Tags State
  tags = signal<Tag[]>([
    // Priority tags - Global, applicable to most entities
    { id: 't-1', name: 'Urgent', category: TagCategory.Priority, color: '#da212c', description: 'Requires immediate attention', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Assembly], usageCount: 23, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-15'), updatedAt: new Date('2024-11-20') },
    { id: 't-2', name: 'High', category: TagCategory.Priority, color: '#e87722', description: 'High priority', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Assembly], usageCount: 45, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-15'), updatedAt: new Date('2024-11-22') },
    { id: 't-3', name: 'Normal', category: TagCategory.Priority, color: '#0063a3', description: 'Normal priority', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Assembly], usageCount: 89, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-15'), updatedAt: new Date('2024-11-25') },
    { id: 't-4', name: 'Low', category: TagCategory.Priority, color: '#6a6e79', description: 'Low priority', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Assembly], usageCount: 12, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-15'), updatedAt: new Date('2024-10-10') },
    
    // Status tags - Global
    { id: 't-5', name: 'Active', category: TagCategory.Status, color: '#1e8a44', description: 'Currently active', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.TeamMember], usageCount: 67, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-20'), updatedAt: new Date('2024-11-26') },
    { id: 't-6', name: 'Paused', category: TagCategory.Status, color: '#e87722', description: 'Temporarily paused', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage], usageCount: 15, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-20'), updatedAt: new Date('2024-11-15') },
    { id: 't-7', name: 'Blocked', category: TagCategory.Status, color: '#da212c', description: 'Blocked by dependency', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Assembly], usageCount: 8, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-20'), updatedAt: new Date('2024-11-10') },
    { id: 't-8', name: 'Completed', category: TagCategory.Status, color: '#059669', description: 'Successfully completed', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Assembly], usageCount: 134, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-20'), updatedAt: new Date('2024-11-27') },
    
    // Type tags - Global
    { id: 't-9', name: 'Custom', category: TagCategory.Type, color: '#8B5CF6', description: 'Custom fabrication', scope: 'global', applicableTo: [EntityType.Project, EntityType.Assembly], usageCount: 42, isGlobal: true, createdBy: 'John Doe', createdAt: new Date('2024-02-01'), updatedAt: new Date('2024-11-23') },
    { id: 't-10', name: 'Standard', category: TagCategory.Type, color: '#0063a3', description: 'Standard production', scope: 'global', applicableTo: [EntityType.Project, EntityType.Assembly], usageCount: 78, isGlobal: true, createdBy: 'John Doe', createdAt: new Date('2024-02-01'), updatedAt: new Date('2024-11-24') },
    { id: 't-11', name: 'Rush', category: TagCategory.Type, color: '#da212c', description: 'Rush order', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage], usageCount: 19, isGlobal: true, createdBy: 'John Doe', createdAt: new Date('2024-02-01'), updatedAt: new Date('2024-11-21') },
    { id: 't-12', name: 'Prototype', category: TagCategory.Type, color: '#e87722', description: 'Prototype development', scope: 'global', applicableTo: [EntityType.Project, EntityType.Assembly], usageCount: 11, isGlobal: true, createdBy: 'John Doe', createdAt: new Date('2024-02-01'), updatedAt: new Date('2024-10-30') },
    
    // Department tags - Workshop-scoped
    { id: 't-13', name: 'Fabrication', category: TagCategory.Department, color: '#0063a3', description: 'Fabrication department', scope: 'workshop', workshopId: 'ws-1', applicableTo: [EntityType.WorkPackage, EntityType.TeamMember, EntityType.Station], usageCount: 156, isGlobal: false, createdBy: 'Jane Smith', createdAt: new Date('2024-02-10'), updatedAt: new Date('2024-11-26') },
    { id: 't-14', name: 'Assembly', category: TagCategory.Department, color: '#1e8a44', description: 'Assembly department', scope: 'workshop', workshopId: 'ws-2', applicableTo: [EntityType.WorkPackage, EntityType.TeamMember, EntityType.Station], usageCount: 92, isGlobal: false, createdBy: 'Jane Smith', createdAt: new Date('2024-02-10'), updatedAt: new Date('2024-11-25') },
    { id: 't-15', name: 'Quality Control', category: TagCategory.Department, color: '#8B5CF6', description: 'QC department', scope: 'global', applicableTo: [EntityType.WorkPackage, EntityType.TeamMember, EntityType.Assembly], usageCount: 67, isGlobal: true, createdBy: 'Jane Smith', createdAt: new Date('2024-02-10'), updatedAt: new Date('2024-11-24') },
    
    // Skill tags - Global, for team members
    { id: 't-16', name: 'Welding', category: TagCategory.Skill, color: '#da212c', description: 'Welding skills required', scope: 'global', applicableTo: [EntityType.TeamMember, EntityType.WorkPackage], usageCount: 43, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-03-01'), updatedAt: new Date('2024-11-22') },
    { id: 't-17', name: 'CNC', category: TagCategory.Skill, color: '#0063a3', description: 'CNC machining skills', scope: 'global', applicableTo: [EntityType.TeamMember, EntityType.Equipment], usageCount: 38, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-03-01'), updatedAt: new Date('2024-11-20') },
    { id: 't-18', name: 'Inspection', category: TagCategory.Skill, color: '#1e8a44', description: 'Quality inspection skills', scope: 'global', applicableTo: [EntityType.TeamMember], usageCount: 51, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-03-01'), updatedAt: new Date('2024-11-23') },
    { id: 't-19', name: 'Assembly', category: TagCategory.Skill, color: '#e87722', description: 'Assembly skills', scope: 'global', applicableTo: [EntityType.TeamMember], usageCount: 62, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-03-01'), updatedAt: new Date('2024-11-24') },
    
    // Quality tags - Global
    { id: 't-20', name: 'Quality Hold', category: TagCategory.Quality, color: '#da212c', description: 'On quality hold', scope: 'global', applicableTo: [EntityType.Assembly, EntityType.WorkPackage], usageCount: 5, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-03-15'), updatedAt: new Date('2024-11-18') },
    { id: 't-21', name: 'Inspection Required', category: TagCategory.Quality, color: '#e87722', description: 'Requires inspection', scope: 'global', applicableTo: [EntityType.Assembly, EntityType.WorkPackage], usageCount: 34, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-03-15'), updatedAt: new Date('2024-11-25') },
    { id: 't-22', name: 'Approved', category: TagCategory.Quality, color: '#1e8a44', description: 'Quality approved', scope: 'global', applicableTo: [EntityType.Assembly, EntityType.WorkPackage, EntityType.Material], usageCount: 112, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-03-15'), updatedAt: new Date('2024-11-26') },
    { id: 't-23', name: 'Rework', category: TagCategory.Quality, color: '#EF4444', description: 'Requires rework', scope: 'global', applicableTo: [EntityType.Assembly, EntityType.WorkPackage], usageCount: 7, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-03-15'), updatedAt: new Date('2024-11-12') },
    
    // NEW: Material Type tags - Global
    { id: 't-24', name: 'Copper', category: TagCategory.MaterialType, color: '#C77A3D', description: 'Copper material', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Material], usageCount: 87, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-10'), updatedAt: new Date('2024-11-26') },
    { id: 't-25', name: 'Steel', category: TagCategory.MaterialType, color: '#71717A', description: 'Steel material', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Material], usageCount: 124, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-10'), updatedAt: new Date('2024-11-27') },
    { id: 't-26', name: 'Stainless Steel', category: TagCategory.MaterialType, color: '#A1A1AA', description: 'Stainless steel material', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Material], usageCount: 56, parentTagId: 't-25', isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-10'), updatedAt: new Date('2024-11-25') },
    { id: 't-27', name: 'PVC', category: TagCategory.MaterialType, color: '#F3F4F6', description: 'PVC material', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Material], usageCount: 42, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-10'), updatedAt: new Date('2024-11-23') },
    
    // NEW: Location tags - Project-scoped examples
    { id: 't-28', name: 'Building A', category: TagCategory.Location, color: '#06B6D4', description: 'Building A location', scope: 'project', projectId: 'proj-1', applicableTo: [EntityType.WorkPackage, EntityType.Assembly], usageCount: 34, isGlobal: false, createdBy: 'John Doe', createdAt: new Date('2024-03-01'), updatedAt: new Date('2024-11-20') },
    { id: 't-29', name: 'Floor 2', category: TagCategory.Location, color: '#0891B2', description: 'Floor 2 location', scope: 'project', projectId: 'proj-1', applicableTo: [EntityType.WorkPackage, EntityType.Assembly], usageCount: 18, isGlobal: false, createdBy: 'John Doe', createdAt: new Date('2024-03-01'), updatedAt: new Date('2024-11-18') },
    
    // NEW: Project Type tags - Global
    { id: 't-30', name: 'Residential', category: TagCategory.ProjectType, color: '#22C55E', description: 'Residential project', scope: 'global', applicableTo: [EntityType.Project], usageCount: 45, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-05'), updatedAt: new Date('2024-11-24') },
    { id: 't-31', name: 'Commercial', category: TagCategory.ProjectType, color: '#0063a3', description: 'Commercial project', scope: 'global', applicableTo: [EntityType.Project], usageCount: 78, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-05'), updatedAt: new Date('2024-11-26') },
    { id: 't-32', name: 'Industrial', category: TagCategory.ProjectType, color: '#e87722', description: 'Industrial project', scope: 'global', applicableTo: [EntityType.Project], usageCount: 32, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-05'), updatedAt: new Date('2024-11-22') },
    
    // NEW: Phase tags - Global
    { id: 't-33', name: 'Design', category: TagCategory.Phase, color: '#A855F7', description: 'Design phase', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage], usageCount: 23, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-08'), updatedAt: new Date('2024-11-19') },
    { id: 't-34', name: 'Fabrication', category: TagCategory.Phase, color: '#EC4899', description: 'Fabrication phase', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage], usageCount: 67, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-08'), updatedAt: new Date('2024-11-25') },
    { id: 't-35', name: 'Installation', category: TagCategory.Phase, color: '#14B8A6', description: 'Installation phase', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage], usageCount: 41, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-08'), updatedAt: new Date('2024-11-21') },
  ]);

  tagSearchQuery = signal('');
  categoryFilter = signal<TagCategory | 'all'>('all');
  showTagCategoryDropdown = signal(false);
  categoryOptions = Object.values(TagCategory);
  
  // Tag Modal State
  showTagModal = signal(false);
  editingTag = signal<Tag | null>(null);
  tagModalForm = signal({
    name: '',
    category: TagCategory.Custom,
    color: '#0063a3',
    description: '',
    scope: 'global' as TagScope,
    workshopId: undefined as string | undefined,
    projectId: undefined as string | undefined,
    applicableTo: [] as EntityType[],
    parentTagId: undefined as string | undefined,
  });
  
  // Available entity types for checkboxes
  entityTypeOptions = Object.values(EntityType);
  
  // Modus semantic colors for Status/Priority tags
  modusSemanticColors = [
    { value: '#1e8a44', label: 'Success / Active', token: '--modus-wc-color-success' },
    { value: '#0063a3', label: 'Primary / Normal', token: '--modus-wc-color-primary' },
    { value: '#fbad26', label: 'Secondary / Amber', token: '--modus-wc-color-secondary' },
    { value: '#e87722', label: 'Warning / High', token: '--modus-wc-color-warning' },
    { value: '#da212c', label: 'Danger / Urgent', token: '--modus-wc-color-danger' },
    { value: '#6a6e79', label: 'Tertiary / Low', token: '--modus-wc-color-tertiary' },
  ];
  
  // Helper: Get semantic color options for select dropdown
  getSemanticColorOptions() {
    return this.modusSemanticColors.map(c => ({ value: c.value, label: c.label }));
  }
  
  // Helper: Map TagCategory to TagType
  getTagTypeFromCategory(category: TagCategory): TagType {
    switch (category) {
      case TagCategory.Status:
        return TagType.Status;
      case TagCategory.Priority:
        return TagType.Priority;
      case TagCategory.Department:
        return TagType.Department;
      // User-defined categories (skills, locations, phases, etc.)
      case TagCategory.Skill:
      case TagCategory.Location:
      case TagCategory.Phase:
      case TagCategory.Customer:
      case TagCategory.Certification:
      case TagCategory.WorkArea:
      case TagCategory.DeliverySchedule:
      case TagCategory.ProjectType:
      case TagCategory.MaterialType:
      case TagCategory.Custom:
        return TagType.UserDefined;
      // Equipment/Material could be counts or user-defined
      case TagCategory.Equipment:
      case TagCategory.Material:
      case TagCategory.Quality:
        return TagType.Count;
      case TagCategory.Type:
        return TagType.Scope;
      default:
        return TagType.UserDefined;
    }
  }
  
  // Helper: Get current tag type based on selected category
  getCurrentTagType(): TagType {
    return this.getTagTypeFromCategory(this.tagModalForm().category);
  }
  
  // Tag Analytics State
  showTagAnalytics = signal(false);
  selectedTagForAnalytics = signal<Tag | null>(null);
  
  // Computed: Ensure all tags have tagType assigned
  tagsWithType = computed(() => {
    return this.tags().map(tag => ({
      ...tag,
      tagType: tag.tagType || this.getTagTypeFromCategory(tag.category)
    }));
  });

  filteredTags = computed(() => {
    let filtered = this.tagsWithType();
    
    const query = this.tagSearchQuery().toLowerCase();
    if (query) {
      filtered = filtered.filter(t =>
        t.name.toLowerCase().includes(query) ||
        t.description?.toLowerCase().includes(query)
      );
    }
    
    if (this.categoryFilter() !== 'all') {
      filtered = filtered.filter(t => t.category === this.categoryFilter());
    }
    
    return filtered;
  });

  groupedTags = computed(() => {
    const filtered = this.filteredTags();
    const groups: CategoryGroup[] = [];
    
    this.categoryOptions.forEach(category => {
      const categoryTags = filtered.filter(t => t.category === category);
      if (categoryTags.length > 0) {
        groups.push({ category, tags: categoryTags });
      }
    });
    
    return groups;
  });

  // Templates State
  templates = signal<Template[]>([
    {
      id: 'tmp-1',
      name: 'Standard Work Package',
      type: TemplateType.WorkPackage,
      description: 'Standard template for fabrication work packages with all required fields',
      usageCount: 67,
      lastUsedAt: new Date('2024-11-25'),
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-09-15'),
      createdBy: 'John Doe'
    },
    {
      id: 'tmp-2',
      name: 'Rush Order Work Package',
      type: TemplateType.WorkPackage,
      description: 'Expedited work package template for rush orders with simplified workflow',
      usageCount: 23,
      lastUsedAt: new Date('2024-11-22'),
      createdAt: new Date('2024-02-01'),
      updatedAt: new Date('2024-10-10'),
      createdBy: 'Jane Smith'
    },
    {
      id: 'tmp-3',
      name: 'Small Project Template',
      type: TemplateType.Project,
      description: 'Template for small-scale projects with basic milestones',
      usageCount: 45,
      lastUsedAt: new Date('2024-11-26'),
      createdAt: new Date('2024-01-20'),
      updatedAt: new Date('2024-08-30'),
      createdBy: 'John Doe'
    },
    {
      id: 'tmp-4',
      name: 'Large Project Template',
      type: TemplateType.Project,
      description: 'Comprehensive template for large projects with detailed phases and checkpoints',
      usageCount: 18,
      lastUsedAt: new Date('2024-11-20'),
      createdAt: new Date('2024-01-20'),
      updatedAt: new Date('2024-11-01'),
      createdBy: 'Emily Rodriguez'
    },
    {
      id: 'tmp-5',
      name: 'Quality Inspection Checklist',
      type: TemplateType.Inspection,
      description: 'Standard QC inspection checklist for fabricated components',
      usageCount: 89,
      lastUsedAt: new Date('2024-11-27'),
      createdAt: new Date('2024-02-15'),
      updatedAt: new Date('2024-10-20'),
      createdBy: 'David Thompson'
    },
    {
      id: 'tmp-6',
      name: 'Welding Inspection Report',
      type: TemplateType.Inspection,
      description: 'Detailed inspection report template for welded joints and assemblies',
      usageCount: 34,
      lastUsedAt: new Date('2024-11-24'),
      createdAt: new Date('2024-03-01'),
      updatedAt: new Date('2024-09-25'),
      createdBy: 'Jessica Martinez'
    },
    {
      id: 'tmp-7',
      name: 'Daily Production Report',
      type: TemplateType.Report,
      description: 'Daily summary of production activities and metrics',
      usageCount: 156,
      lastUsedAt: new Date('2024-11-27'),
      createdAt: new Date('2024-01-05'),
      updatedAt: new Date('2024-07-15'),
      createdBy: 'Jane Smith'
    },
    {
      id: 'tmp-8',
      name: 'Monthly Performance Report',
      type: TemplateType.Report,
      description: 'Monthly KPI and performance metrics report',
      usageCount: 12,
      lastUsedAt: new Date('2024-11-01'),
      createdAt: new Date('2024-01-05'),
      updatedAt: new Date('2024-06-20'),
      createdBy: 'Emily Rodriguez'
    },
    {
      id: 'tmp-9',
      name: 'Custom Fabrication Workflow',
      type: TemplateType.Workflow,
      description: 'Step-by-step workflow for custom fabrication projects',
      usageCount: 41,
      lastUsedAt: new Date('2024-11-23'),
      createdAt: new Date('2024-02-20'),
      updatedAt: new Date('2024-10-05'),
      createdBy: 'John Doe'
    },
    {
      id: 'tmp-10',
      name: 'Standard Assembly Workflow',
      type: TemplateType.Workflow,
      description: 'Standardized workflow for assembly operations',
      usageCount: 52,
      lastUsedAt: new Date('2024-11-25'),
      createdAt: new Date('2024-02-20'),
      updatedAt: new Date('2024-09-10'),
      createdBy: 'Emily Rodriguez'
    }
  ]);

  templateSearchQuery = signal('');
  templateTypeFilter = signal<TemplateType | 'all'>('all');
  showTemplateTypeDropdown = signal(false);
  templateTypeOptions = Object.values(TemplateType);

  filteredTemplates = computed(() => {
    let filtered = this.templates();
    
    const query = this.templateSearchQuery().toLowerCase();
    if (query) {
      filtered = filtered.filter(t =>
        t.name.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query)
      );
    }
    
    if (this.templateTypeFilter() !== 'all') {
      filtered = filtered.filter(t => t.type === this.templateTypeFilter());
    }
    
    return filtered;
  });

  groupedTemplates = computed(() => {
    const filtered = this.filteredTemplates();
    const groups: { type: TemplateType; templates: Template[] }[] = [];
    
    this.templateTypeOptions.forEach(type => {
      const typeTemplates = filtered.filter(t => t.type === type);
      if (typeTemplates.length > 0) {
        groups.push({ type, templates: typeTemplates });
      }
    });
    
    return groups;
  });

  setActiveSection(section: string): void {
    this.activeSection.set(section as SettingsSection);
  }

  onSave(): void {
    console.log('Settings saved:', {
      emailNotifications: this.emailNotifications,
      autoSave: this.autoSave,
      theme: this.theme
    });
    this.toastService.success('Settings saved successfully!');
  }

  onReset(): void {
    this.emailNotifications = true;
    this.autoSave = true;
    this.theme.set('auto');
    this.themeService.setThemePreference('auto');
    console.log('Settings reset to defaults');
  }

  onEmailNotificationsChange(): void {
    this.emailNotifications = !this.emailNotifications;
    console.log('Email notifications:', this.emailNotifications);
  }

  onPushNotificationsChange(): void {
    this.pushNotifications = !this.pushNotifications;
    console.log('Push notifications:', this.pushNotifications);
  }

  onWeeklyDigestChange(): void {
    this.weeklyDigest = !this.weeklyDigest;
    console.log('Weekly digest:', this.weeklyDigest);
  }

  onWorkflowsEnabledChange(): void {
    this.workflowsEnabled = !this.workflowsEnabled;
    console.log('Workflows enabled:', this.workflowsEnabled);
  }

  onAutoAssignTasksChange(): void {
    this.autoAssignTasks = !this.autoAssignTasks;
    console.log('Auto assign tasks:', this.autoAssignTasks);
  }

  onRequireApprovalsChange(): void {
    this.requireApprovals = !this.requireApprovals;
    console.log('Require approvals:', this.requireApprovals);
  }

  onAutocadEnabledChange(): void {
    this.autocadEnabled = !this.autocadEnabled;
    console.log('AutoCAD enabled:', this.autocadEnabled);
  }

  onRevitEnabledChange(): void {
    this.revitEnabled = !this.revitEnabled;
    console.log('Revit enabled:', this.revitEnabled);
  }

  onTeklaEnabledChange(): void {
    this.teklaEnabled = !this.teklaEnabled;
    console.log('Tekla enabled:', this.teklaEnabled);
  }

  onTrimbleConnectEnabledChange(): void {
    this.trimbleConnectEnabled = !this.trimbleConnectEnabled;
    console.log('Trimble Connect enabled:', this.trimbleConnectEnabled);
  }

  onTrimbleConnectAutoSyncChange(): void {
    this.trimbleConnectAutoSync = !this.trimbleConnectAutoSync;
    console.log('Trimble Connect auto sync:', this.trimbleConnectAutoSync);
  }

  onProjectsightEnabledChange(): void {
    this.projectsightEnabled = !this.projectsightEnabled;
    console.log('ProjectSight enabled:', this.projectsightEnabled);
  }

  onAutoBackupEnabledChange(): void {
    this.autoBackupEnabled = !this.autoBackupEnabled;
    console.log('Auto backup enabled:', this.autoBackupEnabled);
  }

  onDisasterRecoveryEnabledChange(): void {
    this.disasterRecoveryEnabled = !this.disasterRecoveryEnabled;
    console.log('Disaster recovery enabled:', this.disasterRecoveryEnabled);
  }

  onChangePassword(): void {
    console.log('Change password clicked');
    this.toastService.info('Change password functionality coming soon!');
  }

  onEnable2FA(): void {
    console.log('Enable 2FA clicked');
    this.toastService.info('Two-Factor Authentication setup coming soon!');
  }

  onAutoSaveChange(): void {
    this.autoSave = !this.autoSave;
    console.log('Auto-save:', this.autoSave);
  }

  onThemeChange(event: any): void {
    // Modus WC select emits CustomEvent with native InputEvent as detail.
    // The actual selected value is on event.target.value (the component's updated value property).
    const newTheme = event.target?.value as ThemePreference;
    if (!newTheme) {
      return;
    }
    this.theme.set(newTheme);
    this.themeService.setThemePreference(newTheme);
  }

  onMockDataToggle(): void {
    const enabled = !this.useMockData();
    this.useMockData.set(enabled);
    
    // Persist to localStorage
    localStorage.setItem(STORAGE_KEYS.mockDataMode, String(enabled));
    
    // Update the facade
    this.dataAccessFacade.setMockDataMode(enabled);
    
    // Force reload projects with new data source
    // The projects component will pick this up through the facade signal
    window.location.reload();
  }

  onViewerModeToggle(): void {
    const newValue = !this.useIframeViewer();
    this.useIframeViewer.set(newValue);
    
    // Persist to localStorage
    localStorage.setItem(STORAGE_KEYS.viewerMode, newValue ? 'iframe' : 'tarball');
    
    // Reload to reinitialize the viewer with the new mode
    window.location.reload();
  }


  onFullNameChange(event: any): void {
    this.fullName = event.detail?.value ?? event.detail ?? event.target?.value ?? '';
  }

  onEmailChange(event: any): void {
    this.emailAddress = event.detail?.value ?? event.detail ?? event.target?.value ?? '';
  }

  onPhoneChange(event: any): void {
    this.phoneNumber = event.detail?.value ?? event.detail ?? event.target?.value ?? '';
  }

  onCompanyChange(event: any): void {
    this.company = event.detail?.value ?? event.detail ?? event.target?.value ?? '';
  }

  onRoleChange(event: any): void {
    this.role = event.detail?.value ?? event.detail ?? event.target?.value ?? '';
  }

  onLanguageChange(event: any): void {
    const newValue = event.target?.value;
    if (newValue) this.language.set(newValue);
  }

  onTimezoneChange(event: any): void {
    const newValue = event.target?.value;
    if (newValue) this.timezone.set(newValue);
  }

  onDateFormatChange(event: any): void {
    const newValue = event.target?.value;
    if (newValue) this.dateFormat.set(newValue);
  }

  // Shop Structure Methods
  toggleWorkshop(workshopNode: WorkshopNode): void {
    const id = workshopNode.workshop.id;
    this.expandedWorkshopIds.update(set => {
      const newSet = new Set(set);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  }

  toggleDepartment(departmentNode: DepartmentNode): void {
    const id = departmentNode.department.id;
    this.expandedDepartmentIds.update(set => {
      const newSet = new Set(set);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  }

  onAddWorkshop(): void {
    const newWorkshop: Workshop = {
      id: `temp-workshop-${Date.now()}`,
      name: 'New Workshop',
      code: 'NEW',
      status: 'planning',
      location: '',
      departmentCount: 0
    };
    
    this.workshops.update(workshops => [...workshops, newWorkshop]);
    this.expandedWorkshopIds.update(set => {
      const newSet = new Set(set);
      newSet.add(newWorkshop.id);
      return newSet;
    });
    
    setTimeout(() => {
      const tree = this.treeData();
      const newNode = tree.find(n => n.workshop.id === newWorkshop.id);
      if (newNode) {
        newNode.isEditing = true;
        newNode.isNew = true;
      }
    }, 0);
  }

  onEditWorkshop(workshop: Workshop, workshopNode: WorkshopNode): void {
    workshopNode.isEditing = true;
  }

  onSaveWorkshop(workshopNode: WorkshopNode, newName: string): void {
    if (!newName.trim()) {
      this.toastService.error('Workshop name cannot be empty');
      return;
    }
    
    workshopNode.workshop.name = newName.trim();
    workshopNode.isEditing = false;
    
    if (workshopNode.isNew) {
      console.log('Creating workshop:', workshopNode.workshop);
      workshopNode.isNew = false;
    } else {
      console.log('Updating workshop:', workshopNode.workshop);
    }
  }

  onCancelWorkshop(workshopNode: WorkshopNode): void {
    if (workshopNode.isNew) {
      this.workshops.update(workshops => 
        workshops.filter(w => w.id !== workshopNode.workshop.id)
      );
    } else {
      workshopNode.isEditing = false;
    }
  }

  onDeleteWorkshop(workshop: Workshop): void {
    if (confirm(`Are you sure you want to delete "${workshop.name}"?\n\nThis will remove the workshop and all its departments and stations.`)) {
      this.workshops.update(workshops => workshops.filter(w => w.id !== workshop.id));
      this.toastService.success(`Workshop "${workshop.name}" has been deleted`);
      console.log('Deleted workshop:', workshop);
    }
  }

  onAddDepartment(workshop: Workshop, workshopNode: WorkshopNode): void {
    const newDepartment: Department = {
      id: `temp-dept-${Date.now()}`,
      workshopId: workshop.id,
      name: 'New Department',
      code: 'NEW',
      color: '#0063a3', // Default Modus primary blue
      status: 'active',
      stationCount: 0
    };
    
    this.departments.update(departments => [...departments, newDepartment]);
    this.expandedWorkshopIds.update(set => {
      const newSet = new Set(set);
      newSet.add(workshop.id);
      return newSet;
    });
    
    setTimeout(() => {
      const workshopNode = this.treeData().find(w => w.workshop.id === workshop.id);
      const deptNode = workshopNode?.departments.find(d => d.department.id === newDepartment.id);
      if (deptNode) {
        deptNode.isEditing = true;
        deptNode.isNew = true;
      }
    }, 0);
  }

  onEditDepartment(department: Department, departmentNode: DepartmentNode): void {
    departmentNode.isEditing = true;
  }

  onSaveDepartment(departmentNode: DepartmentNode, newName: string): void {
    if (!newName.trim()) {
      this.toastService.error('Department name cannot be empty');
      return;
    }
    
    departmentNode.department.name = newName.trim();
    departmentNode.isEditing = false;
    
    if (departmentNode.isNew) {
      console.log('Creating department:', departmentNode.department);
      departmentNode.isNew = false;
    } else {
      console.log('Updating department:', departmentNode.department);
    }
  }
  
  onDepartmentColorClick(departmentNode: DepartmentNode): void {
    // Trigger the hidden color picker
    const colorPicker = document.getElementById(`color-picker-${departmentNode.department.id}`) as HTMLInputElement;
    if (colorPicker) {
      colorPicker.click();
    }
  }
  
  onDepartmentColorChange(departmentNode: DepartmentNode, event: Event): void {
    const input = event.target as HTMLInputElement;
    departmentNode.department.color = input.value;
    
    // Update the department in the signal
    this.departments.update(departments => 
      departments.map(d => 
        d.id === departmentNode.department.id 
          ? { ...d, color: input.value }
          : d
      )
    );
    
    console.log('Department color updated:', departmentNode.department);
  }

  onCancelDepartment(departmentNode: DepartmentNode): void {
    if (departmentNode.isNew) {
      this.departments.update(departments => 
        departments.filter(d => d.id !== departmentNode.department.id)
      );
    } else {
      departmentNode.isEditing = false;
    }
  }

  onDeleteDepartment(department: Department): void {
    if (confirm(`Are you sure you want to delete "${department.name}"?\n\nThis will remove the department and all its stations.`)) {
      this.departments.update(departments => departments.filter(d => d.id !== department.id));
      this.toastService.success(`Department "${department.name}" has been deleted`);
      console.log('Deleted department:', department);
    }
  }

  onAddStation(department: Department, departmentNode: DepartmentNode): void {
    const newStation: Station = {
      id: `temp-station-${Date.now()}`,
      departmentId: department.id,
      workshopId: department.workshopId,
      name: 'New Station',
      code: 'NEW',
      status: 'operational',
      currentUtilization: 0,
      equipmentCount: 0
    };
    
    this.stations.update(stations => [...stations, newStation]);
    this.expandedWorkshopIds.update(set => {
      const newSet = new Set(set);
      newSet.add(department.workshopId);
      return newSet;
    });
    this.expandedDepartmentIds.update(set => {
      const newSet = new Set(set);
      newSet.add(department.id);
      return newSet;
    });
    
    setTimeout(() => {
      const workshopNode = this.treeData().find(w => w.workshop.id === department.workshopId);
      const deptNode = workshopNode?.departments.find(d => d.department.id === department.id);
      const stationNode = deptNode?.stations.find(s => s.station.id === newStation.id);
      if (stationNode) {
        stationNode.isEditing = true;
        stationNode.isNew = true;
      }
    }, 0);
  }

  onEditStation(station: Station, stationNode: StationNode): void {
    stationNode.isEditing = true;
  }

  onSaveStation(stationNode: StationNode, newName: string): void {
    if (!newName.trim()) {
      this.toastService.error('Station name cannot be empty');
      return;
    }
    
    stationNode.station.name = newName.trim();
    stationNode.isEditing = false;
    
    if (stationNode.isNew) {
      console.log('Creating station:', stationNode.station);
      stationNode.isNew = false;
    } else {
      console.log('Updating station:', stationNode.station);
    }
  }

  onCancelStation(stationNode: StationNode): void {
    if (stationNode.isNew) {
      this.stations.update(stations => 
        stations.filter(s => s.id !== stationNode.station.id)
      );
    } else {
      stationNode.isEditing = false;
    }
  }

  onDeleteStation(station: Station): void {
    if (confirm(`Are you sure you want to delete "${station.name}"?`)) {
      this.stations.update(stations => stations.filter(s => s.id !== station.id));
      this.toastService.success(`Station "${station.name}" has been deleted`);
      console.log('Deleted station:', station);
    }
  }

  getStatusColor(status: string): string {
    switch (status.toLowerCase()) {
      case 'active':
      case 'operational':
        return 'success';
      case 'maintenance':
      case 'under_maintenance':
        return 'warning';
      case 'inactive':
      case 'down':
      case 'planning':
        return 'secondary';
      default:
        return 'secondary';
    }
  }

  getStatusText(status: string): string {
    return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  // Team Member Methods
  onTeamSearchChange(event: any): void {
    const value = event.detail?.value ?? event.detail ?? event.target?.value ?? '';
    this.teamSearchQuery.set(value);
  }

  toggleWorkshopFilter(): void {
    this.showWorkshopDropdown.update(v => !v);
    if (this.showWorkshopDropdown()) {
      this.showRoleDropdown.set(false);
      this.showStatusDropdown.set(false);
    }
  }

  selectWorkshopFilter(id: string): void {
    this.selectedWorkshopFilter.set(id);
    this.showWorkshopDropdown.set(false);
  }

  getWorkshopFilterLabel(): string {
    const id = this.selectedWorkshopFilter();
    if (id === 'all') return 'All Workshops';
    const workshop = this.workshops().find(w => w.id === id);
    return workshop ? workshop.name : 'Select Workshop';
  }

  toggleRoleFilter(): void {
    this.showRoleDropdown.update(v => !v);
    if (this.showRoleDropdown()) {
      this.showWorkshopDropdown.set(false);
      this.showStatusDropdown.set(false);
    }
  }

  selectRoleFilter(role: TeamMemberRole | 'all'): void {
    this.roleFilter.set(role);
    this.showRoleDropdown.set(false);
  }

  getRoleFilterLabel(): string {
    return this.roleFilter() === 'all' ? 'All Roles' : this.roleFilter();
  }

  toggleStatusFilter(): void {
    this.showStatusDropdown.update(v => !v);
    if (this.showStatusDropdown()) {
      this.showWorkshopDropdown.set(false);
      this.showRoleDropdown.set(false);
    }
  }

  selectStatusFilter(status: TeamMemberStatus | 'all'): void {
    this.statusFilter.set(status);
    this.showStatusDropdown.set(false);
  }

  getStatusFilterLabel(): string {
    return this.statusFilter() === 'all' ? 'All Statuses' : this.statusFilter();
  }

  hasActiveTeamFilters(): boolean {
    return (
      this.teamSearchQuery() !== '' ||
      this.selectedWorkshopFilter() !== 'all' ||
      this.roleFilter() !== 'all' ||
      this.statusFilter() !== 'all'
    );
  }

  clearTeamFilters(): void {
    this.teamSearchQuery.set('');
    this.selectedWorkshopFilter.set('all');
    this.roleFilter.set('all');
    this.statusFilter.set('all');
  }

  onCreateTeamMember(): void {
    console.log('Create team member clicked');
    this.toastService.info('Create team member functionality coming soon!');
  }

  onEditTeamMember(member: TeamMember): void {
    console.log('Edit team member:', member);
    this.toastService.info(`Edit ${member.firstName} ${member.lastName} - functionality coming soon!`);
  }

  getTeamMemberInitials(member: TeamMember): string {
    return `${member.firstName.charAt(0)}${member.lastName.charAt(0)}`.toUpperCase();
  }

  getTeamMemberAvatarColor(member: TeamMember): string {
    const colors = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4'];
    const hash = (member.firstName + member.lastName)
      .split('')
      .reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  }

  getTeamMemberStatusColor(status: TeamMemberStatus): string {
    switch (status) {
      case TeamMemberStatus.Active:
        return 'success';
      case TeamMemberStatus.OnLeave:
        return 'warning';
      case TeamMemberStatus.Training:
        return 'primary';
      case TeamMemberStatus.Inactive:
        return 'tertiary';
      default:
        return 'secondary';
    }
  }

  getWorkshopName(workshopId: string): string {
    const workshop = this.workshops().find(w => w.id === workshopId);
    return workshop ? workshop.name : workshopId;
  }

  getAllWorkshopNames(member: TeamMember): string {
    return member.workshopIds.map(id => this.getWorkshopName(id)).join(', ');
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  // User Management Methods
  getUserStatusColor(status: string): string {
    switch (status) {
      case 'active':
        return 'success';
      case 'pending':
        return 'warning';
      case 'inactive':
        return 'tertiary';
      default:
        return 'secondary';
    }
  }

  getLicenseUtilization(license: LicenseType): number {
    return Math.round((license.assigned / license.total) * 100);
  }

  getLicenseUtilizationColor(utilization: number): string {
    if (utilization >= 90) return '#dc2626'; // Red
    if (utilization >= 75) return '#f59e0b'; // Orange
    return '#10b981'; // Green
  }

  getPermissionsByCategory(category: PermissionCategory): Permission[] {
    return this.allPermissions().filter(p => p.category === category);
  }

  hasPermissionInMatrix(roleId: string, permissionId: string): boolean {
    const role = this.permissionMatrix().find(r => r.roleId === roleId);
    return role?.permissions[permissionId] ?? false;
  }

  togglePermission(roleId: string, permissionId: string): void {
    this.permissionMatrix.update(matrix => {
      const role = matrix.find(r => r.roleId === roleId);
      if (role) {
        role.permissions[permissionId] = !role.permissions[permissionId];
      }
      return [...matrix];
    });
    console.log(`Toggled permission ${permissionId} for role ${roleId}`);
  }

  // User CRUD operations
  onInviteUser(): void {
    console.log('Invite user clicked');
    this.toastService.info('Invite user functionality coming soon!');
  }

  onEditUser(user: User): void {
    console.log('Edit user:', user);
    this.toastService.info(`Edit ${user.name} - functionality coming soon!`);
  }

  onDeactivateUser(user: User): void {
    if (confirm(`Are you sure you want to deactivate ${user.name}?`)) {
      console.log('Deactivate user:', user);
      this.toastService.success(`User ${user.name} has been deactivated`);
    }
  }

  onResendInvite(user: User): void {
    console.log('Resend invite:', user);
    this.toastService.success(`Invitation resent to ${user.email}`);
  }

  // Role CRUD operations
  onCreateRole(): void {
    console.log('Create role clicked');
    this.toastService.info('Create role functionality coming soon!');
  }

  onEditRole(role: Role): void {
    console.log('Edit role:', role);
    this.toastService.info(`Edit ${role.name} - functionality coming soon!`);
  }

  onDeleteRole(role: Role): void {
    if (confirm(`Are you sure you want to delete the "${role.name}" role?\n\nThis will affect ${role.userCount} users.`)) {
      console.log('Delete role:', role);
      this.toastService.success(`Role "${role.name}" has been deleted`);
    }
  }

  // License operations
  onManageLicense(license: LicenseType): void {
    console.log('Manage license:', license);
    this.toastService.info(`Manage ${license.name} license assignments - functionality coming soon!`);
  }

  // Tags Methods
  toggleTagCategoryDropdown(): void {
    this.showTagCategoryDropdown.update(v => !v);
  }

  selectTagCategory(category: TagCategory | 'all'): void {
    this.categoryFilter.set(category);
    this.showTagCategoryDropdown.set(false);
  }

  getTagCategoryLabel(): string {
    return this.categoryFilter() === 'all' ? 'All Categories' : this.categoryFilter();
  }

  formatTagCategory(category: TagCategory): string {
    return category;
  }
  
  getCategorySelectOptions(): Array<{ label: string; value: string }> {
    return this.categoryOptions.map(cat => ({
      label: this.formatTagCategory(cat),
      value: cat
    }));
  }
  
  getWorkshopSelectOptions(): Array<{ label: string; value: string }> {
    return this.workshops().map(w => ({
      label: w.name,
      value: w.id
    }));
  }
  
  onWorkshopSelectChange(workshopId: string): void {
    this.onTagFormFieldChange('workshopId', workshopId);
  }
  
  getParentTagSelectOptions(): Array<{ label: string; value: string }> {
    return this.getAvailableParentTags().map(t => ({
      label: t.name,
      value: t.id
    }));
  }
  
  onParentTagSelectChange(tagId: string): void {
    this.onTagFormFieldChange('parentTagId', tagId || undefined);
  }
  
  formatEntityType(entityType: EntityType): string {
    // Convert 'work-package' to 'Work Package', etc.
    return entityType
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  hasActiveTagFilters(): boolean {
    return this.tagSearchQuery() !== '' || this.categoryFilter() !== 'all';
  }

  onTagSearchChange(event: any): void {
    const value = event.detail?.value ?? event.detail ?? event.target?.value ?? '';
    this.tagSearchQuery.set(value);
  }

  onUserSearchChange(event: any): void {
    const value = event.detail?.value ?? event.detail ?? event.target?.value ?? '';
    this.userSearchQuery.set(value);
  }

  onRoleSearchChange(event: any): void {
    const value = event.detail?.value ?? event.detail ?? event.target?.value ?? '';
    this.roleSearchQuery.set(value);
  }

  onTemplateSearchChange(event: any): void {
    const value = event.detail?.value ?? event.detail ?? event.target?.value ?? '';
    this.templateSearchQuery.set(value);
  }

  onAutocadApiKeyChange(event: any): void {
    this.autocadApiKey = event.detail?.value ?? event.detail ?? event.target?.value ?? '';
  }

  onRevitApiKeyChange(event: any): void {
    this.revitApiKey = event.detail?.value ?? event.detail ?? event.target?.value ?? '';
  }

  onTeklaApiKeyChange(event: any): void {
    this.teklaApiKey = event.detail?.value ?? event.detail ?? event.target?.value ?? '';
  }

  onTrimbleConnectProjectIdChange(event: any): void {
    this.trimbleConnectProjectId = event.detail?.value ?? event.detail ?? event.target?.value ?? '';
  }

  onProjectsightUrlChange(event: any): void {
    this.projectsightUrl = event.detail?.value ?? event.detail ?? event.target?.value ?? '';
  }

  onProjectsightApiKeyChange(event: any): void {
    this.projectsightApiKey = event.detail?.value ?? event.detail ?? event.target?.value ?? '';
  }

  clearTagFilters(): void {
    this.tagSearchQuery.set('');
    this.categoryFilter.set('all');
  }

  getTagScopeLabel(tag: Tag): string {
    return tag.isGlobal ? 'Global' : 'Workshop';
  }

  getTagScopeColor(tag: Tag): string {
    return tag.isGlobal ? 'success' : 'warning';
  }

  getGlobalTagsCount(): number {
    return this.tags().filter(t => t.isGlobal).length;
  }

  getUnusedTagsCount(): number {
    return this.tags().filter(t => t.usageCount === 0).length;
  }

  onCreateTag(): void {
    // Reset form
    this.tagModalForm.set({
      name: '',
      category: TagCategory.Custom,
      color: '#0063a3',
      description: '',
      scope: 'global',
      workshopId: undefined,
      projectId: undefined,
      applicableTo: [],
      parentTagId: undefined,
    });
    this.editingTag.set(null);
    this.showTagModal.set(true);
  }

  onEditTag(tag: Tag): void {
    // Populate form with existing tag data
    this.tagModalForm.set({
      name: tag.name,
      category: tag.category,
      color: tag.color,
      description: tag.description || '',
      scope: tag.scope,
      workshopId: tag.workshopId,
      projectId: tag.projectId,
      applicableTo: [...tag.applicableTo],
      parentTagId: tag.parentTagId,
    });
    this.editingTag.set(tag);
    this.showTagModal.set(true);
  }

  onDeleteTag(tag: Tag): void {
    if (confirm(`Are you sure you want to delete the "${tag.name}" tag?\n\nThis tag has been used ${tag.usageCount} times.`)) {
      // Remove tag from the list
      this.tags.update(tags => tags.filter(t => t.id !== tag.id));
      this.toastService.success(`Tag "${tag.name}" has been deleted`);
      console.log('Deleted tag:', tag);
    }
  }
  
  onCloseTagModal(): void {
    this.showTagModal.set(false);
    this.editingTag.set(null);
    // Clear validation errors when closing
    this.tagValidationErrors.set({});
  }
  
  // Tag form validation
  tagValidationErrors = signal<Record<string, string>>({});
  
  validateTagForm(): boolean {
    const form = this.tagModalForm();
    const errors: Record<string, string> = {};
    
    // Required: Tag Name
    if (!form.name || form.name.trim().length === 0) {
      errors['name'] = 'Tag name is required';
    }
    
    // Required: Category
    if (!form.category || form.category.trim().length === 0) {
      errors['category'] = 'Category is required';
    }
    
    // Required: Color
    if (!form.color) {
      errors['color'] = 'Color is required';
    }
    
    // Required: At least one entity type
    if (form.applicableTo.length === 0) {
      errors['applicableTo'] = 'Please select at least one entity type';
    }
    
    // Conditional: Workshop scope requires workshop selection
    if (form.scope === 'workshop' && !form.workshopId) {
      errors['workshopId'] = 'Please select a workshop for workshop-scoped tags';
    }
    
    // Conditional: Project scope requires project selection
    if (form.scope === 'project' && !form.projectId) {
      errors['projectId'] = 'Please select a project for project-scoped tags';
    }
    
    this.tagValidationErrors.set(errors);
    return Object.keys(errors).length === 0;
  }
  
  // Helper: Check if tag type uses Modus semantic colors (limited palette)
  usesSemanticColors(): boolean {
    const tagType = this.getCurrentTagType();
    return tagType === TagType.Status || 
           tagType === TagType.Priority || 
           tagType === TagType.Count;
  }
  
  // Helper: Get implementation guidance text
  getImplementationGuidance(): string {
    const tagType = this.getCurrentTagType();
    switch (tagType) {
      case TagType.UserDefined:
        return '✨ Modus WC Preferred - Simple pills for categorization (skills, locations, phases)';
      case TagType.Status:
        return '✨ Modus WC Preferred - Project/work package status with semantic colors';
      case TagType.Priority:
        return '✨ Modus WC Preferred - Priority levels with semantic colors';
      case TagType.Count:
        return '✨ Modus WC Preferred - Usage counts, metrics, notification badges';
      case TagType.Department:
        return '✨ Custom CSS Preferred - Workshop departments with custom colors and icons';
      case TagType.Action:
        return '✨ Custom CSS Preferred - Filter chips and action chips (removable)';
      case TagType.Scope:
        return '✨ Custom CSS Preferred - Scope indicators and system flags';
      case TagType.User:
        return '✨ Custom CSS Preferred - User avatars with initials';
      default:
        return '';
    }
  }
  
  // Helper: Get preview style based on tag type
  getPreviewClass(): string {
    const tagType = this.getCurrentTagType();
    switch (tagType) {
      case TagType.UserDefined:
        return 'tag-pill';
      case TagType.Status:
      case TagType.Priority:
        return 'status-badge';
      case TagType.Count:
        return 'count-badge';
      case TagType.Department:
        return 'department-tag';
      case TagType.Action:
        return 'filter-chip';
      case TagType.Scope:
        return 'scope-badge';
      case TagType.User:
        return 'user-avatar-tag';
      default:
        return 'tag-pill';
    }
  }

  onSaveTag(): void {
    // Validate form before saving
    if (!this.validateTagForm()) {
      return;
    }
    
    const form = this.tagModalForm();
    const editingTag = this.editingTag();
    
    if (editingTag) {
      // Update existing tag
      this.tags.update(tags => tags.map(t => {
        if (t.id === editingTag.id) {
          return {
            ...t,
            name: form.name.trim(),
            tagType: this.getTagTypeFromCategory(form.category),
            category: form.category,
            color: form.color,
            description: form.description.trim(),
            scope: form.scope,
            workshopId: form.workshopId,
            projectId: form.projectId,
            applicableTo: form.applicableTo,
            parentTagId: form.parentTagId,
            updatedAt: new Date(),
          };
        }
        return t;
      }));
      console.log('Updated tag:', editingTag.id);
    } else {
      // Create new tag
      const newTag: Tag = {
        id: `t-${Date.now()}`,
        name: form.name.trim(),
        tagType: this.getTagTypeFromCategory(form.category),
        category: form.category,
        color: form.color,
        description: form.description.trim(),
        scope: form.scope,
        workshopId: form.workshopId,
        projectId: form.projectId,
        applicableTo: form.applicableTo,
        parentTagId: form.parentTagId,
        usageCount: 0,
        lastUsedAt: undefined,
        isGlobal: form.scope === 'global',
        createdBy: 'John Doe', // TODO: Get from auth service
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      this.tags.update(tags => [...tags, newTag]);
      console.log('Created new tag:', newTag);
    }
    
    // Clear validation errors on successful save
    this.tagValidationErrors.set({});
    
    // Reset form
    this.tagModalForm.set({
      name: '',
      category: TagCategory.Custom,
      color: '#0063a3',
      description: '',
      scope: 'global' as TagScope,
      workshopId: undefined as string | undefined,
      projectId: undefined as string | undefined,
      applicableTo: [] as EntityType[],
      parentTagId: undefined as string | undefined,
    });
    
    this.onCloseTagModal();
  }
  
  onTagFormFieldChange(field: string, value: any): void {
    // Update the form field
    this.tagModalForm.update(form => ({
      ...form,
      [field]: value
    }));
    
    // If there are validation errors, re-validate to clear them dynamically
    if (Object.keys(this.tagValidationErrors()).length > 0) {
      this.validateTagForm();
    }
  }
  
  toggleEntityTypeApplicability(entityType: EntityType): void {
    this.tagModalForm.update(form => {
      const applicableTo = [...form.applicableTo];
      const index = applicableTo.indexOf(entityType);
      
      if (index > -1) {
        applicableTo.splice(index, 1);
      } else {
        applicableTo.push(entityType);
      }
      
      return { ...form, applicableTo };
    });
  }
  
  isEntityTypeSelected(entityType: EntityType): boolean {
    return this.tagModalForm().applicableTo.includes(entityType);
  }
  
  // Get available parent tags (same category, not itself)
  getAvailableParentTags(): Tag[] {
    const form = this.tagModalForm();
    const editingTag = this.editingTag();
    
    return this.tags().filter(t => 
      t.category === form.category && 
      (!editingTag || t.id !== editingTag.id)
    );
  }
  
  // Tag Analytics Methods
  onViewTagAnalytics(tag: Tag): void {
    this.selectedTagForAnalytics.set(tag);
    this.showTagAnalytics.set(true);
  }
  
  onCloseTagAnalytics(): void {
    this.showTagAnalytics.set(false);
    this.selectedTagForAnalytics.set(null);
  }

  // Bulk Operations Methods
  onExportTags(): void {
    const tagsData = JSON.stringify(this.tags(), null, 2);
    const blob = new Blob([tagsData], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tags-export-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    window.URL.revokeObjectURL(url);
    console.log('Exported tags');
  }

  onImportTags(): void {
    this.toastService.info('Import tags functionality coming soon! This will allow you to upload a JSON file with tag definitions.');
    console.log('Import tags clicked');
  }

  onCleanupUnusedTags(): void {
    const unusedTags = this.tags().filter(t => t.usageCount === 0);
    
    if (unusedTags.length === 0) {
      this.toastService.info('No unused tags found!');
      return;
    }
    
    if (confirm(`Are you sure you want to delete ${unusedTags.length} unused tag(s)?\n\nThis action cannot be undone.`)) {
      this.tags.update(tags => tags.filter(t => t.usageCount > 0));
      this.toastService.success(`Deleted ${unusedTags.length} unused tag(s)`);
      console.log(`Deleted ${unusedTags.length} unused tags`);
    }
  }

  // ============================================
  // TAG RULE ENGINE
  // ============================================

  /**
   * Validates a set of tags against all active rules for a given entity type
   * Returns validation result with errors, warnings, and suggestions
   */

  // Templates Methods
  toggleTemplateTypeDropdown(): void {
    this.showTemplateTypeDropdown.update(v => !v);
  }

  selectTemplateType(type: TemplateType | 'all'): void {
    this.templateTypeFilter.set(type);
    this.showTemplateTypeDropdown.set(false);
  }

  getTemplateTypeLabel(): string {
    return this.templateTypeFilter() === 'all' ? 'All Types' : this.templateTypeFilter();
  }

  hasActiveTemplateFilters(): boolean {
    return this.templateSearchQuery() !== '' || this.templateTypeFilter() !== 'all';
  }

  clearTemplateFilters(): void {
    this.templateSearchQuery.set('');
    this.templateTypeFilter.set('all');
  }

  onCreateTemplate(): void {
    console.log('Create template clicked');
    this.toastService.info('Create template functionality coming soon!');
  }

  onEditTemplate(template: Template): void {
    console.log('Edit template:', template);
    this.toastService.info(`Edit ${template.name} - functionality coming soon!`);
  }

  onDeleteTemplate(template: Template): void {
    if (confirm(`Are you sure you want to delete the "${template.name}" template?\n\nThis template has been used ${template.usageCount} times.`)) {
      this.templates.update(templates => templates.filter(t => t.id !== template.id));
      this.toastService.success(`Template "${template.name}" has been deleted`);
      console.log('Delete template:', template);
    }
  }

  onDuplicateTemplate(template: Template): void {
    console.log('Duplicate template:', template);
    this.toastService.info(`Duplicate ${template.name} - functionality coming soon!`);
  }

  // Helper method for getting tag by ID (used by templates)
  getTagById(tagId: string): Tag | undefined {
    return this.tags().find(t => t.id === tagId);
  }

  // Helper method for template: Get related tags (same category, excluding current tag)
  getRelatedTags(tag: Tag): Tag[] {
    return this.tags()
      .filter(t => t.category === tag.category && t.id !== tag.id)
      .slice(0, 5);
  }
}

