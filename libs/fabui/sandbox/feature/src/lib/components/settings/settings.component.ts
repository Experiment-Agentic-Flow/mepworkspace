import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  ModusWcButton, 
  ModusWcSwitch,
  ModusWcSelect,
  ModusWcTextInput,
  ModusWcBadge,
  ModusWcModal,
  ModusWcCheckbox,
  ModusWcTextarea
} from '@trimble-oss/moduswebcomponents-angular';

type SettingsSection = 
  | 'profile' | 'preferences' | 'notifications' | 'security'
  | 'shop-structure' | 'team-members' | 'workflows'
  | 'users' | 'roles-permissions' | 'permissions-matrix' | 'licensing'
  | 'tags' | 'tag-sets' | 'tag-rules' | 'templates'
  | 'cad-bim' | 'trimble-connect' | 'projectsight'
  | 'ai-features' | 'ai-behavior' | 'ai-training' | 'ai-api'
  | 'advanced' | 'backup-recovery';

interface NavSubItem {
  id: SettingsSection;
  label: string;
}

interface NavGroup {
  id: string;
  label: string;
  icon: string;
  items: NavSubItem[];
  expanded?: boolean;
}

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

type TagScope = 'global' | 'workshop' | 'project';

interface Tag {
  id: string;
  name: string;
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

// Tag Sets - predefined groups of tags for quick application
interface TagSet {
  id: string;
  name: string;
  description: string;
  tags: string[];  // Tag IDs
  applicableTo: EntityType[];
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  usageCount: number;
}

// Tag Rules - validation and automation rules
interface TagRuleCondition {
  entityType: EntityType;
  requiredTags?: string[];  // Must have these tags
  excludedTags?: string[];  // Cannot have these tags
  minTags?: number;
  maxTags?: number;
}

interface TagRuleAction {
  autoApplyTags?: string[];  // Auto-apply these tags
  suggestTags?: string[];     // Suggest these tags
  preventSave?: boolean;      // Block save if rule violated
  showWarning?: boolean;      // Show warning but allow save
  warningMessage?: string;
}

interface TagRule {
  id: string;
  name: string;
  description: string;
  conditions: TagRuleCondition;
  actions: TagRuleAction;
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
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

// Tag Rule Engine Interfaces
interface TagValidationResult {
  isValid: boolean;
  errors: TagValidationError[];
  warnings: TagValidationWarning[];
  suggestedTags: string[]; // Tag IDs
  autoApplyTags: string[]; // Tag IDs
}

interface TagValidationError {
  ruleId: string;
  ruleName: string;
  message: string;
}

interface TagValidationWarning {
  ruleId: string;
  ruleName: string;
  message: string;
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
    ModusWcButton,
    ModusWcSwitch,
    ModusWcSelect,
    ModusWcTextInput,
    ModusWcBadge,
    ModusWcModal,
    ModusWcCheckbox,
    ModusWcTextarea
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
})
export class SettingsComponent {
  // Expose enums to template
  PermissionCategory = PermissionCategory;
  TagCategory = TagCategory;
  TemplateType = TemplateType;
  EntityType = EntityType;
  
  // Navigation state
  activeSection = signal<SettingsSection>('profile');
  expandedGroups = signal<Set<string>>(new Set(['general'])); // Start with General expanded
  
  // Navigation groups with sub-items
  navGroups: NavGroup[] = [
    {
      id: 'general',
      label: 'General',
      icon: 'settings',
      items: [
        { id: 'profile', label: 'Profile' },
        { id: 'preferences', label: 'Preferences' },
        { id: 'notifications', label: 'Notifications' },
        { id: 'security', label: 'Security' }
      ]
    },
    {
      id: 'shop-setup',
      label: 'Shop Setup',
      icon: 'factory',
      items: [
        { id: 'shop-structure', label: 'Shop Structure' },
        { id: 'team-members', label: 'Team Members' },
        { id: 'workflows', label: 'Workflows' }
      ]
    },
    {
      id: 'users-roles',
      label: 'Users & Roles',
      icon: 'user_permissions',
      items: [
        { id: 'users', label: 'Users' },
        { id: 'roles-permissions', label: 'Roles & Permissions' },
        { id: 'permissions-matrix', label: 'Permissions Matrix' },
        { id: 'licensing', label: 'Licensing' }
      ]
    },
    {
      id: 'standards',
      label: 'Standards',
      icon: 'flag',
      items: [
        { id: 'tags', label: 'Tags' },
        { id: 'tag-sets', label: 'Tag Sets' },
        { id: 'tag-rules', label: 'Tag Rules' },
        { id: 'templates', label: 'Templates' }
      ]
    },
    {
      id: 'integrations',
      label: 'System Integrations',
      icon: 'map_markers',
      items: [
        { id: 'cad-bim', label: 'CAD/BIM Integration' },
        { id: 'trimble-connect', label: 'Trimble Connect' },
        { id: 'projectsight', label: 'ProjectSight' }
      ]
    },
    {
      id: 'ai-config',
      label: 'AI Configuration',
      icon: 'ai_stars',
      items: [
        { id: 'ai-features', label: 'AI Features' },
        { id: 'ai-behavior', label: 'Behavior' },
        { id: 'ai-training', label: 'Training Data' },
        { id: 'ai-api', label: 'API Settings' }
      ]
    },
    {
      id: 'advanced',
      label: 'Advanced',
      icon: 'tune',
      items: [
        { id: 'backup-recovery', label: 'Backup & Recovery' }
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
  language = 'en-US';
  timezone = 'America/New_York';
  dateFormat = 'MM/DD/YYYY';
  autoSave = true;
  theme = 'light';
  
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
      status: 'active',
      stationCount: 3
    },
    {
      id: 'dept-2',
      workshopId: 'ws-1',
      name: 'Welding & Finishing',
      code: 'WF',
      status: 'active',
      stationCount: 2
    },
    {
      id: 'dept-3',
      workshopId: 'ws-2',
      name: 'Final Assembly',
      code: 'FA',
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
    { id: 't-1', name: 'Urgent', category: TagCategory.Priority, color: '#DC2626', description: 'Requires immediate attention', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Assembly], usageCount: 23, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-15'), updatedAt: new Date('2024-11-20') },
    { id: 't-2', name: 'High', category: TagCategory.Priority, color: '#F59E0B', description: 'High priority', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Assembly], usageCount: 45, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-15'), updatedAt: new Date('2024-11-22') },
    { id: 't-3', name: 'Normal', category: TagCategory.Priority, color: '#3B82F6', description: 'Normal priority', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Assembly], usageCount: 89, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-15'), updatedAt: new Date('2024-11-25') },
    { id: 't-4', name: 'Low', category: TagCategory.Priority, color: '#6B7280', description: 'Low priority', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Assembly], usageCount: 12, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-15'), updatedAt: new Date('2024-10-10') },
    
    // Status tags - Global
    { id: 't-5', name: 'Active', category: TagCategory.Status, color: '#10B981', description: 'Currently active', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.TeamMember], usageCount: 67, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-20'), updatedAt: new Date('2024-11-26') },
    { id: 't-6', name: 'Paused', category: TagCategory.Status, color: '#F59E0B', description: 'Temporarily paused', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage], usageCount: 15, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-20'), updatedAt: new Date('2024-11-15') },
    { id: 't-7', name: 'Blocked', category: TagCategory.Status, color: '#DC2626', description: 'Blocked by dependency', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Assembly], usageCount: 8, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-20'), updatedAt: new Date('2024-11-10') },
    { id: 't-8', name: 'Completed', category: TagCategory.Status, color: '#059669', description: 'Successfully completed', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Assembly], usageCount: 134, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-20'), updatedAt: new Date('2024-11-27') },
    
    // Type tags - Global
    { id: 't-9', name: 'Custom', category: TagCategory.Type, color: '#8B5CF6', description: 'Custom fabrication', scope: 'global', applicableTo: [EntityType.Project, EntityType.Assembly], usageCount: 42, isGlobal: true, createdBy: 'John Doe', createdAt: new Date('2024-02-01'), updatedAt: new Date('2024-11-23') },
    { id: 't-10', name: 'Standard', category: TagCategory.Type, color: '#3B82F6', description: 'Standard production', scope: 'global', applicableTo: [EntityType.Project, EntityType.Assembly], usageCount: 78, isGlobal: true, createdBy: 'John Doe', createdAt: new Date('2024-02-01'), updatedAt: new Date('2024-11-24') },
    { id: 't-11', name: 'Rush', category: TagCategory.Type, color: '#DC2626', description: 'Rush order', scope: 'global', applicableTo: [EntityType.Project, EntityType.WorkPackage], usageCount: 19, isGlobal: true, createdBy: 'John Doe', createdAt: new Date('2024-02-01'), updatedAt: new Date('2024-11-21') },
    { id: 't-12', name: 'Prototype', category: TagCategory.Type, color: '#F59E0B', description: 'Prototype development', scope: 'global', applicableTo: [EntityType.Project, EntityType.Assembly], usageCount: 11, isGlobal: true, createdBy: 'John Doe', createdAt: new Date('2024-02-01'), updatedAt: new Date('2024-10-30') },
    
    // Department tags - Workshop-scoped
    { id: 't-13', name: 'Fabrication', category: TagCategory.Department, color: '#3B82F6', description: 'Fabrication department', scope: 'workshop', workshopId: 'ws-1', applicableTo: [EntityType.WorkPackage, EntityType.TeamMember, EntityType.Station], usageCount: 156, isGlobal: false, createdBy: 'Jane Smith', createdAt: new Date('2024-02-10'), updatedAt: new Date('2024-11-26') },
    { id: 't-14', name: 'Assembly', category: TagCategory.Department, color: '#10B981', description: 'Assembly department', scope: 'workshop', workshopId: 'ws-2', applicableTo: [EntityType.WorkPackage, EntityType.TeamMember, EntityType.Station], usageCount: 92, isGlobal: false, createdBy: 'Jane Smith', createdAt: new Date('2024-02-10'), updatedAt: new Date('2024-11-25') },
    { id: 't-15', name: 'Quality Control', category: TagCategory.Department, color: '#8B5CF6', description: 'QC department', scope: 'global', applicableTo: [EntityType.WorkPackage, EntityType.TeamMember, EntityType.Assembly], usageCount: 67, isGlobal: true, createdBy: 'Jane Smith', createdAt: new Date('2024-02-10'), updatedAt: new Date('2024-11-24') },
    
    // Skill tags - Global, for team members
    { id: 't-16', name: 'Welding', category: TagCategory.Skill, color: '#DC2626', description: 'Welding skills required', scope: 'global', applicableTo: [EntityType.TeamMember, EntityType.WorkPackage], usageCount: 43, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-03-01'), updatedAt: new Date('2024-11-22') },
    { id: 't-17', name: 'CNC', category: TagCategory.Skill, color: '#3B82F6', description: 'CNC machining skills', scope: 'global', applicableTo: [EntityType.TeamMember, EntityType.Equipment], usageCount: 38, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-03-01'), updatedAt: new Date('2024-11-20') },
    { id: 't-18', name: 'Inspection', category: TagCategory.Skill, color: '#10B981', description: 'Quality inspection skills', scope: 'global', applicableTo: [EntityType.TeamMember], usageCount: 51, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-03-01'), updatedAt: new Date('2024-11-23') },
    { id: 't-19', name: 'Assembly', category: TagCategory.Skill, color: '#F59E0B', description: 'Assembly skills', scope: 'global', applicableTo: [EntityType.TeamMember], usageCount: 62, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-03-01'), updatedAt: new Date('2024-11-24') },
    
    // Quality tags - Global
    { id: 't-20', name: 'Quality Hold', category: TagCategory.Quality, color: '#DC2626', description: 'On quality hold', scope: 'global', applicableTo: [EntityType.Assembly, EntityType.WorkPackage], usageCount: 5, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-03-15'), updatedAt: new Date('2024-11-18') },
    { id: 't-21', name: 'Inspection Required', category: TagCategory.Quality, color: '#F59E0B', description: 'Requires inspection', scope: 'global', applicableTo: [EntityType.Assembly, EntityType.WorkPackage], usageCount: 34, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-03-15'), updatedAt: new Date('2024-11-25') },
    { id: 't-22', name: 'Approved', category: TagCategory.Quality, color: '#10B981', description: 'Quality approved', scope: 'global', applicableTo: [EntityType.Assembly, EntityType.WorkPackage, EntityType.Material], usageCount: 112, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-03-15'), updatedAt: new Date('2024-11-26') },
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
    { id: 't-31', name: 'Commercial', category: TagCategory.ProjectType, color: '#3B82F6', description: 'Commercial project', scope: 'global', applicableTo: [EntityType.Project], usageCount: 78, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-05'), updatedAt: new Date('2024-11-26') },
    { id: 't-32', name: 'Industrial', category: TagCategory.ProjectType, color: '#F59E0B', description: 'Industrial project', scope: 'global', applicableTo: [EntityType.Project], usageCount: 32, isGlobal: true, createdBy: 'System', createdAt: new Date('2024-01-05'), updatedAt: new Date('2024-11-22') },
    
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
    color: '#3B82F6',
    description: '',
    scope: 'global' as TagScope,
    workshopId: undefined as string | undefined,
    projectId: undefined as string | undefined,
    applicableTo: [] as EntityType[],
    parentTagId: undefined as string | undefined,
  });
  
  // Available entity types for checkboxes
  entityTypeOptions = Object.values(EntityType);
  
  // Tag Analytics State
  showTagAnalytics = signal(false);
  selectedTagForAnalytics = signal<Tag | null>(null);
  
  // Rule Engine Demo State
  showRuleDemo = false;
  demoEntityType: EntityType = EntityType.WorkPackage;
  demoSelectedTags: string[] = [];
  demoValidationResult: TagValidationResult | null = null;
  
  // Tag Sets State
  tagSets = signal<TagSet[]>([
    {
      id: 'ts-1',
      name: 'Copper Work Package Set',
      description: 'Standard tags for copper plumbing work packages',
      tags: ['t-24', 't-2', 't-16', 't-21'],  // Copper, High Priority, Welding, Inspection Required
      applicableTo: [EntityType.WorkPackage],
      createdBy: 'Jane Smith',
      createdAt: new Date('2024-02-15'),
      updatedAt: new Date('2024-11-20'),
      usageCount: 34
    },
    {
      id: 'ts-2',
      name: 'Steel Fabrication Set',
      description: 'Standard tags for steel fabrication projects',
      tags: ['t-25', 't-3', 't-17', 't-34'],  // Steel, Normal Priority, CNC, Fabrication Phase
      applicableTo: [EntityType.Project, EntityType.WorkPackage],
      createdBy: 'John Doe',
      createdAt: new Date('2024-02-20'),
      updatedAt: new Date('2024-11-18'),
      usageCount: 56
    },
    {
      id: 'ts-3',
      name: 'Quality Inspection Set',
      description: 'Tags for items requiring quality inspection',
      tags: ['t-21', 't-18', 't-15'],  // Inspection Required, Inspection skill, Quality Control dept
      applicableTo: [EntityType.Assembly, EntityType.WorkPackage],
      createdBy: 'David Thompson',
      createdAt: new Date('2024-03-01'),
      updatedAt: new Date('2024-11-22'),
      usageCount: 42
    },
    {
      id: 'ts-4',
      name: 'Rush Order Set',
      description: 'Tags for expedited rush orders',
      tags: ['t-11', 't-1', 't-34'],  // Rush, Urgent, Fabrication Phase
      applicableTo: [EntityType.Project, EntityType.WorkPackage],
      createdBy: 'John Doe',
      createdAt: new Date('2024-03-10'),
      updatedAt: new Date('2024-11-25'),
      usageCount: 19
    }
  ]);
  
  // Tag Rules State
  tagRules = signal<TagRule[]>([
    {
      id: 'tr-1',
      name: 'Rush Orders Must Be High Priority',
      description: 'Work packages or projects tagged as "Rush" must have priority set to "High" or "Urgent"',
      conditions: {
        entityType: EntityType.WorkPackage,
        requiredTags: ['t-11'],  // Rush tag
      },
      actions: {
        suggestTags: ['t-1', 't-2'],  // Suggest Urgent or High
        showWarning: true,
        warningMessage: 'Rush orders typically require High or Urgent priority. Consider adding a priority tag.'
      },
      isActive: true,
      createdBy: 'System',
      createdAt: new Date('2024-02-01'),
      updatedAt: new Date('2024-11-15')
    },
    {
      id: 'tr-2',
      name: 'Copper Work Requires Plumbing Skills',
      description: 'Work packages with copper material should suggest welding skills',
      conditions: {
        entityType: EntityType.WorkPackage,
        requiredTags: ['t-24'],  // Copper tag
      },
      actions: {
        suggestTags: ['t-16'],  // Welding skill
        showWarning: false
      },
      isActive: true,
      createdBy: 'Jane Smith',
      createdAt: new Date('2024-02-10'),
      updatedAt: new Date('2024-11-18')
    },
    {
      id: 'tr-3',
      name: 'Quality Hold Blocks Completion',
      description: 'Assemblies with "Quality Hold" tag cannot be marked as "Completed"',
      conditions: {
        entityType: EntityType.Assembly,
        requiredTags: ['t-20'],  // Quality Hold
        excludedTags: ['t-8'],   // Completed
      },
      actions: {
        preventSave: true,
        showWarning: true,
        warningMessage: 'Items on quality hold cannot be marked as completed. Please resolve quality issues first.'
      },
      isActive: true,
      createdBy: 'System',
      createdAt: new Date('2024-03-01'),
      updatedAt: new Date('2024-11-20')
    },
    {
      id: 'tr-4',
      name: 'Minimum Tags for Work Packages',
      description: 'Work packages must have at least 2 tags',
      conditions: {
        entityType: EntityType.WorkPackage,
        minTags: 2,
      },
      actions: {
        showWarning: true,
        warningMessage: 'Work packages should have at least 2 tags for proper organization and filtering.'
      },
      isActive: true,
      createdBy: 'System',
      createdAt: new Date('2024-03-05'),
      updatedAt: new Date('2024-11-22')
    }
  ]);

  filteredTags = computed(() => {
    let filtered = this.tags();
    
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

  setActiveSection(section: SettingsSection): void {
    this.activeSection.set(section);
  }

  isActive(section: SettingsSection): boolean {
    return this.activeSection() === section;
  }

  toggleGroup(groupId: string): void {
    const expanded = this.expandedGroups();
    const newExpanded = new Set(expanded);
    
    if (newExpanded.has(groupId)) {
      newExpanded.delete(groupId);
    } else {
      newExpanded.add(groupId);
    }
    
    this.expandedGroups.set(newExpanded);
  }

  isGroupExpanded(groupId: string): boolean {
    return this.expandedGroups().has(groupId);
  }

  onSave(): void {
    console.log('Settings saved:', {
      emailNotifications: this.emailNotifications,
      autoSave: this.autoSave,
      theme: this.theme
    });
    alert('Settings saved successfully!');
  }

  onReset(): void {
    this.emailNotifications = true;
    this.autoSave = true;
    this.theme = 'light';
    console.log('Settings reset to defaults');
  }

  onEmailNotificationsChange(event: any): void {
    this.emailNotifications = event.detail;
    console.log('Email notifications:', this.emailNotifications);
  }

  onPushNotificationsChange(event: any): void {
    this.pushNotifications = event.detail;
    console.log('Push notifications:', this.pushNotifications);
  }

  onWeeklyDigestChange(event: any): void {
    this.weeklyDigest = event.detail;
    console.log('Weekly digest:', this.weeklyDigest);
  }

  onChangePassword(): void {
    console.log('Change password clicked');
    alert('Change password functionality coming soon!');
  }

  onEnable2FA(): void {
    console.log('Enable 2FA clicked');
    alert('Two-Factor Authentication setup coming soon!');
  }

  onAutoSaveChange(event: any): void {
    this.autoSave = event.detail;
    console.log('Auto-save:', this.autoSave);
  }

  onThemeChange(event: any): void {
    this.theme = event.detail;
    console.log('Theme:', this.theme);
  }

  onFullNameChange(event: any): void {
    this.fullName = event.target.value;
  }

  onEmailChange(event: any): void {
    this.emailAddress = event.target.value;
  }

  onPhoneChange(event: any): void {
    this.phoneNumber = event.target.value;
  }

  onCompanyChange(event: any): void {
    this.company = event.target.value;
  }

  onRoleChange(event: any): void {
    this.role = event.target.value;
  }

  onLanguageChange(event: any): void {
    this.language = event.detail;
    console.log('Language:', this.language);
  }

  onTimezoneChange(event: any): void {
    this.timezone = event.detail;
    console.log('Timezone:', this.timezone);
  }

  onDateFormatChange(event: any): void {
    this.dateFormat = event.detail;
    console.log('Date Format:', this.dateFormat);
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
      alert('Workshop name cannot be empty');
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
      console.log('Deleted workshop:', workshop);
    }
  }

  onAddDepartment(workshop: Workshop, workshopNode: WorkshopNode): void {
    const newDepartment: Department = {
      id: `temp-dept-${Date.now()}`,
      workshopId: workshop.id,
      name: 'New Department',
      code: 'NEW',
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
      alert('Department name cannot be empty');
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
      alert('Station name cannot be empty');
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
    this.teamSearchQuery.set(event.detail);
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
    alert('Create team member functionality coming soon!');
  }

  onEditTeamMember(member: TeamMember): void {
    console.log('Edit team member:', member);
    alert(`Edit ${member.firstName} ${member.lastName} - functionality coming soon!`);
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
    alert('Invite user functionality coming soon!');
  }

  onEditUser(user: User): void {
    console.log('Edit user:', user);
    alert(`Edit ${user.name} - functionality coming soon!`);
  }

  onDeactivateUser(user: User): void {
    if (confirm(`Are you sure you want to deactivate ${user.name}?`)) {
      console.log('Deactivate user:', user);
      alert(`User ${user.name} would be deactivated`);
    }
  }

  onResendInvite(user: User): void {
    console.log('Resend invite:', user);
    alert(`Invitation resent to ${user.email}`);
  }

  // Role CRUD operations
  onCreateRole(): void {
    console.log('Create role clicked');
    alert('Create role functionality coming soon!');
  }

  onEditRole(role: Role): void {
    console.log('Edit role:', role);
    alert(`Edit ${role.name} - functionality coming soon!`);
  }

  onDeleteRole(role: Role): void {
    if (confirm(`Are you sure you want to delete the "${role.name}" role?\n\nThis will affect ${role.userCount} users.`)) {
      console.log('Delete role:', role);
      alert(`Role ${role.name} would be deleted`);
    }
  }

  // License operations
  onManageLicense(license: LicenseType): void {
    console.log('Manage license:', license);
    alert(`Manage ${license.name} license assignments - functionality coming soon!`);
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

  clearTagFilters(): void {
    this.tagSearchQuery.set('');
    this.categoryFilter.set('all');
  }

  getTagScopeLabel(tag: Tag): string {
    return tag.isGlobal ? 'Global' : 'Workshop';
  }

  getTagScopeColor(tag: Tag): string {
    return tag.isGlobal ? 'primary' : 'secondary';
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
      color: '#3B82F6',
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
      console.log('Deleted tag:', tag);
    }
  }
  
  onCloseTagModal(): void {
    this.showTagModal.set(false);
    this.editingTag.set(null);
  }
  
  onSaveTag(): void {
    const form = this.tagModalForm();
    const editingTag = this.editingTag();
    
    // Validation
    if (!form.name.trim()) {
      alert('Tag name is required');
      return;
    }
    
    if (form.applicableTo.length === 0) {
      alert('Please select at least one entity type');
      return;
    }
    
    if (form.scope === 'workshop' && !form.workshopId) {
      alert('Please select a workshop for workshop-scoped tags');
      return;
    }
    
    if (form.scope === 'project' && !form.projectId) {
      alert('Please select a project for project-scoped tags');
      return;
    }
    
    if (editingTag) {
      // Update existing tag
      this.tags.update(tags => tags.map(t => {
        if (t.id === editingTag.id) {
          return {
            ...t,
            name: form.name.trim(),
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
    
    this.onCloseTagModal();
  }
  
  onTagFormFieldChange(field: string, value: any): void {
    this.tagModalForm.update(form => ({
      ...form,
      [field]: value
    }));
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
    alert('Import tags functionality coming soon!\n\nThis will allow you to upload a JSON file with tag definitions.');
    console.log('Import tags clicked');
  }

  onCleanupUnusedTags(): void {
    const unusedTags = this.tags().filter(t => t.usageCount === 0);
    
    if (unusedTags.length === 0) {
      alert('No unused tags found!');
      return;
    }
    
    if (confirm(`Are you sure you want to delete ${unusedTags.length} unused tag(s)?\n\nThis action cannot be undone.`)) {
      this.tags.update(tags => tags.filter(t => t.usageCount > 0));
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
  validateTagsAgainstRules(entityType: EntityType, selectedTags: string[]): TagValidationResult {
    const activeRules = this.tagRules().filter(r => r.isActive && r.conditions.entityType === entityType);
    const result: TagValidationResult = {
      isValid: true,
      errors: [],
      warnings: [],
      suggestedTags: [],
      autoApplyTags: [],
    };

    for (const rule of activeRules) {
      const ruleResult = this.evaluateRule(rule, selectedTags);
      
      if (!ruleResult.passes) {
        if (rule.actions.preventSave) {
          result.isValid = false;
          result.errors.push({
            ruleId: rule.id,
            ruleName: rule.name,
            message: rule.actions.warningMessage || `Rule "${rule.name}" violated`,
          });
        } else if (rule.actions.showWarning) {
          result.warnings.push({
            ruleId: rule.id,
            ruleName: rule.name,
            message: rule.actions.warningMessage || `Rule "${rule.name}" suggests changes`,
          });
        }
      }

      // Collect suggestions and auto-apply tags
      if (rule.actions.suggestTags && rule.actions.suggestTags.length > 0) {
        // Only suggest if required tags are present
        if (!rule.conditions.requiredTags || 
            rule.conditions.requiredTags.every(tagId => selectedTags.includes(tagId))) {
          result.suggestedTags.push(...rule.actions.suggestTags.filter(
            tagId => !selectedTags.includes(tagId) && !result.suggestedTags.includes(tagId)
          ));
        }
      }

      if (rule.actions.autoApplyTags && rule.actions.autoApplyTags.length > 0) {
        if (!rule.conditions.requiredTags || 
            rule.conditions.requiredTags.every(tagId => selectedTags.includes(tagId))) {
          result.autoApplyTags.push(...rule.actions.autoApplyTags.filter(
            tagId => !selectedTags.includes(tagId) && !result.autoApplyTags.includes(tagId)
          ));
        }
      }
    }

    return result;
  }

  /**
   * Evaluates a single rule against selected tags
   */
  private evaluateRule(rule: TagRule, selectedTags: string[]): { passes: boolean; reason?: string } {
    const conditions = rule.conditions;

    // Check required tags
    if (conditions.requiredTags && conditions.requiredTags.length > 0) {
      const hasRequiredTags = conditions.requiredTags.every(tagId => selectedTags.includes(tagId));
      if (!hasRequiredTags) {
        return { passes: true, reason: 'Required tags not present (rule not applicable)' };
      }
    }

    // Check excluded tags (if required tags are present)
    if (conditions.excludedTags && conditions.excludedTags.length > 0) {
      const hasExcludedTags = conditions.excludedTags.some(tagId => selectedTags.includes(tagId));
      if (hasExcludedTags) {
        return { passes: false, reason: 'Contains excluded tags' };
      }
    }

    // Check minimum tags
    if (conditions.minTags !== undefined && selectedTags.length < conditions.minTags) {
      return { passes: false, reason: `Minimum ${conditions.minTags} tags required` };
    }

    // Check maximum tags
    if (conditions.maxTags !== undefined && selectedTags.length > conditions.maxTags) {
      return { passes: false, reason: `Maximum ${conditions.maxTags} tags allowed` };
    }

    return { passes: true };
  }

  /**
   * Applies auto-apply tags and returns the updated tag list
   */
  applyAutoTags(entityType: EntityType, currentTags: string[]): string[] {
    const validation = this.validateTagsAgainstRules(entityType, currentTags);
    return [...new Set([...currentTags, ...validation.autoApplyTags])];
  }

  /**
   * Gets suggested tags for a given entity type and current tags
   */
  getSuggestedTags(entityType: EntityType, currentTags: string[]): Tag[] {
    const validation = this.validateTagsAgainstRules(entityType, currentTags);
    return validation.suggestedTags
      .map(tagId => this.getTagById(tagId))
      .filter((tag): tag is Tag => tag !== undefined);
  }

  /**
   * Demo: Test rule engine with sample data
   */
  testRuleEngine(): void {
    console.log('=== Testing Tag Rule Engine ===');
    
    // Test 1: Rush order without priority
    console.log('\nTest 1: Rush order (missing priority)');
    const test1 = this.validateTagsAgainstRules(EntityType.WorkPackage, ['t-11']); // Rush tag
    console.log('Result:', test1);
    
    // Test 2: Quality hold with completed
    console.log('\nTest 2: Quality Hold + Completed (should fail)');
    const test2 = this.validateTagsAgainstRules(EntityType.Assembly, ['t-20', 't-8']); // Quality Hold + Completed
    console.log('Result:', test2);
    
    // Test 3: Minimum tags
    console.log('\nTest 3: Work package with only 1 tag (needs 2)');
    const test3 = this.validateTagsAgainstRules(EntityType.WorkPackage, ['t-5']); // Only Active tag
    console.log('Result:', test3);
    
    // Test 4: Copper work (should suggest welding)
    console.log('\nTest 4: Copper material (should suggest welding)');
    const test4 = this.validateTagsAgainstRules(EntityType.WorkPackage, ['t-24']); // Copper tag
    console.log('Result:', test4);
    
    alert('Rule engine test complete! Check console for results.');
  }

  // Demo Widget Methods
  toggleDemoTag(tagId: string): void {
    const index = this.demoSelectedTags.indexOf(tagId);
    if (index > -1) {
      this.demoSelectedTags.splice(index, 1);
    } else {
      this.demoSelectedTags.push(tagId);
    }
    // Clear results when tags change
    this.demoValidationResult = null;
  }

  runDemoValidation(): void {
    this.demoValidationResult = this.validateTagsAgainstRules(
      this.demoEntityType,
      this.demoSelectedTags
    );
  }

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
    alert('Create template functionality coming soon!');
  }

  onEditTemplate(template: Template): void {
    console.log('Edit template:', template);
    alert(`Edit ${template.name} - functionality coming soon!`);
  }

  onDeleteTemplate(template: Template): void {
    if (confirm(`Are you sure you want to delete the "${template.name}" template?\n\nThis template has been used ${template.usageCount} times.`)) {
      console.log('Delete template:', template);
      alert(`Template ${template.name} would be deleted`);
    }
  }

  onDuplicateTemplate(template: Template): void {
    console.log('Duplicate template:', template);
    alert(`Duplicate ${template.name} - functionality coming soon!`);
  }

  // Tag Sets Methods
  getTagById(tagId: string): Tag | undefined {
    return this.tags().find(t => t.id === tagId);
  }

  onCreateTagSet(): void {
    console.log('Create tag set clicked');
    alert('Create tag set functionality coming soon!');
  }

  onEditTagSet(tagSet: TagSet): void {
    console.log('Edit tag set:', tagSet);
    alert(`Edit ${tagSet.name} - functionality coming soon!`);
  }

  onDeleteTagSet(tagSet: TagSet): void {
    if (confirm(`Are you sure you want to delete the "${tagSet.name}" tag set?\n\nThis tag set has been used ${tagSet.usageCount} times.`)) {
      console.log('Delete tag set:', tagSet);
      alert(`Tag set ${tagSet.name} would be deleted`);
    }
  }

  // Tag Rules Methods
  onCreateTagRule(): void {
    console.log('Create tag rule clicked');
    alert('Create tag rule functionality coming soon!');
  }

  onEditTagRule(rule: TagRule): void {
    console.log('Edit tag rule:', rule);
    alert(`Edit ${rule.name} - functionality coming soon!`);
  }

  onDeleteTagRule(rule: TagRule): void {
    if (confirm(`Are you sure you want to delete the "${rule.name}" tag rule?`)) {
      console.log('Delete tag rule:', rule);
      alert(`Tag rule ${rule.name} would be deleted`);
    }
  }

  onToggleTagRule(rule: TagRule): void {
    this.tagRules.update(rules => {
      const updatedRules = rules.map(r => {
        if (r.id === rule.id) {
          return { ...r, isActive: !r.isActive };
        }
        return r;
      });
      return updatedRules;
    });
    console.log(`Tag rule "${rule.name}" ${rule.isActive ? 'deactivated' : 'activated'}`);
  }

  // Helper method for template: Get related tags (same category, excluding current tag)
  getRelatedTags(tag: Tag): Tag[] {
    return this.tags()
      .filter(t => t.category === tag.category && t.id !== tag.id)
      .slice(0, 5);
  }
}

