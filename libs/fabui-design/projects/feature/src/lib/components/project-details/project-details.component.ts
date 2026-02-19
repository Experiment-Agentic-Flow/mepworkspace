import { animate, style, transition, trigger } from '@angular/animations';
import { CommonModule } from '@angular/common';
import { Component, computed, HostListener, OnInit, OnDestroy, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { DataAccessFacade, Project, projectNameToSlug } from '@hcworkspace/fabui-design/shared/data-access';
import { ModusWcButtonComponent, ModusWcButtonGroupComponent, ModusWcTextInputComponent, ModusWcBadgeComponent, ModusWcIconComponent, ModusWcTabsComponent, ModusWcCheckboxComponent, ModusWcSelectComponent, MOBILE_BREAKPOINT } from '@hcworkspace/fabui-design/ui-components';
import { DxDataGridModule } from 'devextreme-angular';
import { CountBadgeComponent, StatusBadgeComponent, StatusChipComponent, LabelBadgeComponent } from '@hcworkspace/fabui-design/shared/feature';
import { ProjectDetailsToolbarPanelComponent } from './project-details-toolbar-panel/project-details-toolbar-panel.component';

// File and folder interfaces
interface FileItem {
  id: string;
  name: string;
  type:
    | 'ifc'
    | 'trb'
    | 'rvt'
    | 'dwg'
    | 'pdf'
    | 'nwd'
    | 'nwc'
    | 'skp'
    | 'fbx'
    | 'obj'
    | 'dae'
    | 'stl'
    | '3ds'
    | 'dxf'
    | 'dgn';
  size: number;
  uploadDate: string;
  uploadedBy: string;
  version?: string;
  status: 'active' | 'archived';
  selected?: boolean;
  parentFolderId?: string;
}

interface FolderItem {
  id: string;
  name: string;
  parentFolderId?: string;
  itemCount: number;
  uploadDate: string;
  uploadedBy: string;
}

interface FileSource {
  name: 'trimble-connect' | 'project-sight';
  displayName: string;
  buttonText: string;
  files: FileItem[];
  folders: FolderItem[];
  expanded: boolean;
}

// Legacy interface for backward compatibility (Models tab)
interface ProjectFile {
  id: string;
  name: string;
  type: 'ifc' | 'trb' | 'rvt' | 'dwg' | 'pdf';
  size: number;
  uploadDate: string;
  uploadedBy: string;
  version?: string;
  source: 'local' | 'trimble-connect' | 'autodesk';
  status: 'active' | 'archived';
  selected?: boolean;
}

// Corsa View interface
interface CorsaView {
  id: string;
  name: string;
  description?: string;
  modelIds: string[]; // IDs of models included in this view
  modelNames: string[]; // Names of models for display
  workPackageCount: number;
  createdDate: string;
  createdBy: string;
  lastModified: string;
}

// Assembly interface
interface Assembly {
  id: string;
  assemblyNumber: string;
  name: string;
  type: 'Duct' | 'Pipe' | 'Conduit' | 'Cable Tray' | 'Hangers' | 'Equipment';
  quantity: number;
  nominalSize: number; // in inches
  length: number; // in inches
  pieceNumber: string;
  status?: 'Not Started' | 'In Fab' | 'QA' | 'Complete';
  material?: 'Steel' | 'Aluminum' | 'Stainless Steel' | 'Copper' | 'PVC';
  weight?: number; // in lbs
  location?: string; // Zone or location
  priority?: 'High' | 'Medium' | 'Low';
  selected?: boolean; // For bulk operations
}

// Work Package interface
interface WorkPackage {
  id: string;
  name: string;
  description?: string;
  status: 'Not Started' | 'In Progress' | 'In Review' | 'Complete' | 'On Hold';
  progress: number;
  dueDate: string;
  assignedTo: string;
  createdDate: string;
  lastModified: string;
  assemblies: Assembly[]; // Assemblies assigned to this work package
  expanded?: boolean; // For accordion state
  priority?: 'High' | 'Medium' | 'Low';
  estimatedHours?: number;
  materialsRequired?: string[];
  dependencies?: string[]; // IDs of dependent work packages
}

// Filter option interface
interface FilterOption {
  label: string;
  value: string;
}

@Component({
  selector: 'fabui-project-details',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcButtonGroupComponent, ModusWcBadgeComponent, ModusWcIconComponent, ModusWcTextInputComponent, ModusWcTabsComponent, ModusWcCheckboxComponent, ModusWcSelectComponent, DxDataGridModule, CountBadgeComponent, StatusBadgeComponent, StatusChipComponent, LabelBadgeComponent, ProjectDetailsToolbarPanelComponent],
  templateUrl: './project-details.component.html',
  styleUrls: ['./project-details.component.scss'],
  animations: [
    trigger('drillDown', [
      transition('* => *', [
        style({ transform: 'translateX(30px)', opacity: 0 }),
        animate('300ms ease-out', style({ transform: 'translateX(0)', opacity: 1 })),
      ]),
    ]),
  ],
})
export class ProjectDetailsComponent implements OnInit, OnDestroy {
  // Toolbar Panel
  toolbarPanel = viewChild<ProjectDetailsToolbarPanelComponent>('toolbarPanel');
  toolbarPanelOpen = signal<boolean>(false);
  toolbarPanelClosing = signal<boolean>(false);
  toolbarPanelWidth = signal<number>(320);
  readonly toolbarWidth = 48; // Width of the floating toolbar
  
  // Mobile viewport detection
  isMobileViewport = signal<boolean>(false);
  private mediaQuery: MediaQueryList | null = null;
  private mediaQueryHandler: ((e: MediaQueryListEvent) => void) | null = null;
  
  // State
  projectSlug = signal<string>('');
  project = signal<Project | null>(null);
  loading = signal(true); // Start as true to prevent flash while loading
  error = signal<string | null>(null);
  activeTab = signal<'corsa-views' | 'models' | 'files' | 'work-packages' | 'activity' | 'settings'>('corsa-views');
  
  // Feature flags
  showCorsaViews = signal(true); // Show Corsa Views feature
  showFilesTab = signal(true); // Show Files tab
  showViewToggle = signal(true); // Show view toggle (grid/list)

  // Tabs configuration for modus-wc-tabs
  tabs = computed(() => {
    const tabList: { id: string; label: string }[] = [];
    if (this.showCorsaViews()) {
      tabList.push({ id: 'corsa-views', label: 'Corsa Views' });
    }
    if (this.showFilesTab()) {
      tabList.push({ id: 'files', label: 'Files' });
    }
    tabList.push({ id: 'work-packages', label: 'Work Packages' });
    tabList.push({ id: 'activity', label: 'Activity' });
    return tabList;
  });

  activeTabIndex = computed(() => {
    const currentTab = this.activeTab();
    const index = this.tabs().findIndex(t => t.id === currentTab);
    return index >= 0 ? index : 0;
  });

  // View & Filter State (Models Tab)
  viewMode = signal<'grid' | 'list'>('grid');
  selectedTypeFilter = signal<string>('all');
  selectedStatusFilter = signal<string>('all');
  showArchived = signal(false);
  showTypeDropdown = signal(false);
  showStatusDropdown = signal(false);

  // Files Tab State
  fileSources = signal<FileSource[]>([]);
  selectedFileTypes = signal<string[]>([]); // Multi-select support
  showFileTypeDropdown = signal(false);

  // Separate navigation state for each source
  trimbleConnectBreadcrumbs = signal<{ id: string; name: string }[]>([]);
  trimbleConnectFolderId = signal<string | null>(null);
  projectSightBreadcrumbs = signal<{ id: string; name: string }[]>([]);
  projectSightFolderId = signal<string | null>(null);

  // Mock files data
  allFiles = signal<ProjectFile[]>([
    {
      id: 'file-001',
      name: 'Building A - Ground Floor.ifc',
      type: 'ifc',
      size: 45800000,
      uploadDate: '2025-11-10T14:30:00Z',
      uploadedBy: 'John Smith',
      version: 'v2.4',
      source: 'trimble-connect',
      status: 'active',
    },
    {
      id: 'file-002',
      name: 'HVAC System Layout.trb',
      type: 'trb',
      size: 32400000,
      uploadDate: '2025-11-08T09:15:00Z',
      uploadedBy: 'Sarah Johnson',
      version: 'v1.2',
      source: 'trimble-connect',
      status: 'active',
    },
    {
      id: 'file-003',
      name: 'Electrical Plans.dwg',
      type: 'dwg',
      size: 12300000,
      uploadDate: '2025-11-05T16:45:00Z',
      uploadedBy: 'Mike Wilson',
      source: 'autodesk',
      status: 'active',
    },
    {
      id: 'file-004',
      name: 'Structural Model.rvt',
      type: 'rvt',
      size: 87600000,
      uploadDate: '2025-11-01T11:20:00Z',
      uploadedBy: 'Emily Davis',
      version: 'v3.1',
      source: 'autodesk',
      status: 'active',
    },
    {
      id: 'file-005',
      name: 'MEP Coordination.ifc',
      type: 'ifc',
      size: 54200000,
      uploadDate: '2025-10-28T08:00:00Z',
      uploadedBy: 'John Smith',
      version: 'v2.0',
      source: 'local',
      status: 'active',
    },
    {
      id: 'file-006',
      name: 'Site Plan.pdf',
      type: 'pdf',
      size: 2100000,
      uploadDate: '2025-10-25T13:30:00Z',
      uploadedBy: 'Sarah Johnson',
      source: 'local',
      status: 'archived',
    },
  ]);

  // Filter options (Models Tab)
  typeOptions: FilterOption[] = [
    { label: 'All Types', value: 'all' },
    { label: 'IFC Models', value: 'ifc' },
    { label: 'TRB Models', value: 'trb' },
    { label: 'Revit Files', value: 'rvt' },
    { label: 'AutoCAD', value: 'dwg' },
    { label: 'PDF Documents', value: 'pdf' },
  ];

  // File type options (Files Tab - Multi-select)
  fileTypeOptions: FilterOption[] = [
    { label: 'IFC Models', value: 'ifc' },
    { label: 'TRB Models', value: 'trb' },
    { label: 'Revit Files', value: 'rvt' },
    { label: 'AutoCAD', value: 'dwg' },
    { label: 'PDF Documents', value: 'pdf' },
    { label: 'Navisworks', value: 'nwd' },
    { label: 'SketchUp', value: 'skp' },
    { label: 'FBX', value: 'fbx' },
    { label: 'OBJ', value: 'obj' },
    { label: 'STL', value: 'stl' },
    { label: 'DXF', value: 'dxf' },
  ];

  statusOptions: FilterOption[] = [
    { label: 'All Status', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Archived', value: 'archived' },
  ];

  // Mock Corsa Views data
  corsaViews = signal<CorsaView[]>([
    {
      id: 'view-001',
      name: 'MEP Coordination View',
      description: 'Combined view of mechanical, electrical, and plumbing systems',
      modelIds: ['file-001', 'file-002', 'file-003'],
      modelNames: ['Building A - Ground Floor.ifc', 'HVAC System Layout.trb', 'Electrical Plans.dwg'],
      workPackageCount: 12,
      createdDate: '2025-11-08T10:00:00Z',
      createdBy: 'John Smith',
      lastModified: '2025-11-10T15:30:00Z',
    },
    {
      id: 'view-002',
      name: 'Structural Analysis',
      description: 'Full structural model for analysis',
      modelIds: ['file-004'],
      modelNames: ['Structural Model.rvt'],
      workPackageCount: 8,
      createdDate: '2025-11-05T14:20:00Z',
      createdBy: 'Emily Davis',
      lastModified: '2025-11-09T09:45:00Z',
    },
    {
      id: 'view-003',
      name: 'Ground Floor Complete',
      description: 'All models for ground floor coordination',
      modelIds: ['file-001', 'file-005'],
      modelNames: ['Building A - Ground Floor.ifc', 'MEP Coordination.ifc'],
      workPackageCount: 15,
      createdDate: '2025-11-01T11:00:00Z',
      createdBy: 'Sarah Johnson',
      lastModified: '2025-11-11T08:20:00Z',
    },
    {
      id: 'view-004',
      name: 'Full Building Coordination',
      description: 'Complete building view with all systems and floors',
      modelIds: ['file-001', 'file-002', 'file-003', 'file-004', 'file-005'],
      modelNames: [
        'Building A - Ground Floor.ifc',
        'HVAC System Layout.trb',
        'Electrical Plans.dwg',
        'Structural Model.rvt',
        'MEP Coordination.ifc',
      ],
      workPackageCount: 24,
      createdDate: '2025-10-30T09:00:00Z',
      createdBy: 'John Smith',
      lastModified: '2025-11-12T16:45:00Z',
    },
  ]);

  // Mock Work Packages Data
  workPackages = signal<WorkPackage[]>([
    {
      id: 'wp-001',
      name: 'Ductwork - Level 1',
      description: 'HVAC ductwork fabrication and installation for first floor',
      status: 'In Progress',
      progress: 65,
      dueDate: '2025-12-15T00:00:00Z',
      assignedTo: 'Mike Johnson',
      createdDate: '2025-11-01T09:00:00Z',
      lastModified: '2025-11-18T14:30:00Z',
      expanded: false,
      priority: 'High',
      estimatedHours: 120,
      materialsRequired: ['Galvanized Steel', 'Sealant', 'Hangers'],
      assemblies: [
        {
          id: 'asm-001',
          assemblyNumber: 'DU-001',
          name: 'Main Supply Duct',
          type: 'Duct',
          quantity: 12,
          nominalSize: 24,
          length: 120,
          pieceNumber: 'P-001',
          status: 'In Fab',
          material: 'Steel',
          weight: 450,
          location: 'Zone A',
          priority: 'High',
        },
        {
          id: 'asm-002',
          assemblyNumber: 'DU-002',
          name: 'Return Air Duct',
          type: 'Duct',
          quantity: 8,
          nominalSize: 20,
          length: 96,
          pieceNumber: 'P-002',
          status: 'Complete',
          material: 'Steel',
          weight: 320,
          location: 'Zone A',
          priority: 'High',
        },
        {
          id: 'asm-003',
          assemblyNumber: 'DU-003',
          name: 'Branch Duct - East Wing',
          type: 'Duct',
          quantity: 15,
          nominalSize: 12,
          length: 60,
          pieceNumber: 'P-003',
          status: 'In Fab',
          material: 'Aluminum',
          weight: 180,
          location: 'Zone B',
          priority: 'Medium',
        },
        {
          id: 'asm-004',
          assemblyNumber: 'DU-004',
          name: 'Flex Duct Connector',
          type: 'Duct',
          quantity: 24,
          nominalSize: 8,
          length: 36,
          pieceNumber: 'P-004',
          status: 'Not Started',
          material: 'Aluminum',
          weight: 120,
          location: 'Zone B',
          priority: 'Low',
        },
      ],
    },
    {
      id: 'wp-002',
      name: 'Piping - Mechanical Room',
      description: 'Hot and cold water piping systems for mechanical room',
      status: 'In Progress',
      progress: 45,
      dueDate: '2025-12-10T00:00:00Z',
      assignedTo: 'Sarah Williams',
      createdDate: '2025-10-28T10:00:00Z',
      lastModified: '2025-11-18T11:20:00Z',
      expanded: false,
      priority: 'High',
      estimatedHours: 80,
      materialsRequired: ['Copper Pipe', 'Insulation', 'Fittings'],
      assemblies: [
        {
          id: 'asm-005',
          assemblyNumber: 'PI-001',
          name: 'Hot Water Supply Main',
          type: 'Pipe',
          quantity: 6,
          nominalSize: 4,
          length: 240,
          pieceNumber: 'P-005',
          status: 'In Fab',
          material: 'Copper',
          weight: 280,
          location: 'Mech Room',
          priority: 'High',
        },
        {
          id: 'asm-006',
          assemblyNumber: 'PI-002',
          name: 'Cold Water Return',
          type: 'Pipe',
          quantity: 6,
          nominalSize: 4,
          length: 240,
          pieceNumber: 'P-006',
          status: 'QA',
          material: 'Copper',
          weight: 280,
          location: 'Mech Room',
          priority: 'High',
        },
        {
          id: 'asm-007',
          assemblyNumber: 'PI-003',
          name: 'Domestic Water Branch',
          type: 'Pipe',
          quantity: 10,
          nominalSize: 2,
          length: 120,
          pieceNumber: 'P-007',
          status: 'Not Started',
          material: 'Copper',
          weight: 150,
          location: 'Zone C',
          priority: 'Medium',
        },
      ],
    },
    {
      id: 'wp-003',
      name: 'Electrical Conduit - Level 2',
      description: 'Electrical conduit runs and panel connections for second floor',
      status: 'Not Started',
      progress: 0,
      dueDate: '2025-12-20T00:00:00Z',
      assignedTo: 'Tom Anderson',
      createdDate: '2025-11-05T08:00:00Z',
      lastModified: '2025-11-15T09:00:00Z',
      expanded: false,
      priority: 'Medium',
      estimatedHours: 100,
      materialsRequired: ['EMT Conduit', 'PVC Conduit', 'Cable Tray'],
      assemblies: [
        {
          id: 'asm-008',
          assemblyNumber: 'EC-001',
          name: 'Power Distribution Conduit',
          type: 'Conduit',
          quantity: 20,
          nominalSize: 2,
          length: 144,
          pieceNumber: 'P-008',
          status: 'Not Started',
          material: 'Steel',
          weight: 240,
          location: 'Level 2',
          priority: 'Medium',
        },
        {
          id: 'asm-009',
          assemblyNumber: 'EC-002',
          name: 'Lighting Circuit Conduit',
          type: 'Conduit',
          quantity: 30,
          nominalSize: 1,
          length: 96,
          pieceNumber: 'P-009',
          status: 'Not Started',
          material: 'PVC',
          weight: 90,
          location: 'Level 2',
          priority: 'Low',
        },
        {
          id: 'asm-010',
          assemblyNumber: 'EC-003',
          name: 'Data Cable Conduit',
          type: 'Conduit',
          quantity: 15,
          nominalSize: 1.5,
          length: 120,
          pieceNumber: 'P-010',
          status: 'Not Started',
          material: 'PVC',
          weight: 120,
          location: 'Level 2',
          priority: 'Low',
        },
        {
          id: 'asm-011',
          assemblyNumber: 'CT-001',
          name: 'Main Cable Tray Run',
          type: 'Cable Tray',
          quantity: 8,
          nominalSize: 12,
          length: 240,
          pieceNumber: 'P-011',
          status: 'Not Started',
          material: 'Aluminum',
          weight: 320,
          location: 'Level 2',
          priority: 'Medium',
        },
      ],
    },
    {
      id: 'wp-004',
      name: 'Fire Protection - Full Building',
      description: 'Fire sprinkler system installation across all floors',
      status: 'In Review',
      progress: 90,
      dueDate: '2025-11-25T00:00:00Z',
      assignedTo: 'Lisa Chen',
      createdDate: '2025-10-20T07:00:00Z',
      lastModified: '2025-11-17T16:45:00Z',
      expanded: false,
      priority: 'High',
      estimatedHours: 160,
      materialsRequired: ['Black Steel Pipe', 'Sprinkler Heads', 'Hangers'],
      dependencies: ['wp-002'],
      assemblies: [
        {
          id: 'asm-012',
          assemblyNumber: 'FP-001',
          name: 'Sprinkler Main Header',
          type: 'Pipe',
          quantity: 4,
          nominalSize: 6,
          length: 360,
          pieceNumber: 'P-012',
          status: 'Complete',
          material: 'Steel',
          weight: 850,
          location: 'All Floors',
          priority: 'High',
        },
        {
          id: 'asm-013',
          assemblyNumber: 'FP-002',
          name: 'Branch Lines - North',
          type: 'Pipe',
          quantity: 12,
          nominalSize: 2,
          length: 180,
          pieceNumber: 'P-013',
          status: 'Complete',
          material: 'Steel',
          weight: 420,
          location: 'All Floors',
          priority: 'High',
        },
        {
          id: 'asm-014',
          assemblyNumber: 'FP-003',
          name: 'Branch Lines - South',
          type: 'Pipe',
          quantity: 12,
          nominalSize: 2,
          length: 180,
          pieceNumber: 'P-014',
          status: 'QA',
          material: 'Steel',
          weight: 420,
          location: 'All Floors',
          priority: 'High',
        },
        {
          id: 'asm-015',
          assemblyNumber: 'FP-004',
          name: 'Drop Lines',
          type: 'Pipe',
          quantity: 48,
          nominalSize: 1,
          length: 72,
          pieceNumber: 'P-015',
          status: 'In Fab',
          material: 'Steel',
          weight: 680,
          location: 'All Floors',
          priority: 'Medium',
        },
      ],
    },
  ]);

  // Unassigned Assemblies
  unassignedAssemblies = signal<Assembly[]>([
    {
      id: 'asm-016',
      assemblyNumber: 'UN-001',
      name: 'Spare Duct Section',
      type: 'Duct',
      quantity: 5,
      nominalSize: 16,
      length: 84,
      pieceNumber: 'P-016',
      status: 'Not Started',
      material: 'Steel',
      weight: 160,
      location: 'Warehouse',
      priority: 'Low',
    },
    {
      id: 'asm-017',
      assemblyNumber: 'UN-002',
      name: 'Emergency Bypass Pipe',
      type: 'Pipe',
      quantity: 2,
      nominalSize: 3,
      length: 180,
      pieceNumber: 'P-017',
      status: 'Not Started',
      material: 'Stainless Steel',
      weight: 95,
      location: 'Zone D',
      priority: 'High',
    },
    {
      id: 'asm-018',
      assemblyNumber: 'UN-003',
      name: 'Additional Conduit Run',
      type: 'Conduit',
      quantity: 10,
      nominalSize: 1.5,
      length: 120,
      pieceNumber: 'P-018',
      status: 'Not Started',
      material: 'PVC',
      weight: 80,
      location: 'Zone E',
      priority: 'Low',
    },
    {
      id: 'asm-019',
      assemblyNumber: 'UN-004',
      name: 'Cable Tray Extension',
      type: 'Cable Tray',
      quantity: 4,
      nominalSize: 6,
      length: 144,
      pieceNumber: 'P-019',
      status: 'Not Started',
      material: 'Aluminum',
      weight: 120,
      location: 'Zone E',
      priority: 'Medium',
    },
    {
      id: 'asm-020',
      assemblyNumber: 'UN-005',
      name: 'Equipment Hangers',
      type: 'Hangers',
      quantity: 50,
      nominalSize: 0,
      length: 24,
      pieceNumber: 'P-020',
      status: 'Not Started',
      material: 'Steel',
      weight: 200,
      location: 'Various',
      priority: 'Medium',
    },
  ]);

  // Unassigned accordion state
  unassignedExpanded = signal(false);

  // ===== Work Package Filters =====
  wpSearchTerm = signal('');
  wpStatusFilter = signal<WorkPackage['status'] | 'All'>('All');
  wpPriorityFilter = signal<'All' | 'High' | 'Medium' | 'Low'>('All');
  wpAssignedToFilter = signal<string>('All');

  // Filter dropdown states
  showWpStatusDropdown = signal(false);
  showWpPriorityDropdown = signal(false);
  showWpAssignedToDropdown = signal(false);

  // Select options for Modus selects
  readonly wpStatusOptions = [
    { label: 'All Status', value: 'All' },
    { label: 'Not Started', value: 'Not Started' },
    { label: 'In Progress', value: 'In Progress' },
    { label: 'In Review', value: 'In Review' },
    { label: 'Complete', value: 'Complete' },
    { label: 'On Hold', value: 'On Hold' },
  ];

  readonly wpPriorityOptions = [
    { label: 'All Priority', value: 'All' },
    { label: 'High', value: 'High' },
    { label: 'Medium', value: 'Medium' },
    { label: 'Low', value: 'Low' },
  ];

  // ===== Work Package Summary Computed Values =====

  // Total assemblies across all work packages
  totalAssignedAssemblies = computed(() => {
    return this.workPackages().reduce((sum, wp) => sum + wp.assemblies.length, 0);
  });

  // Total unassigned assemblies
  totalUnassignedAssemblies = computed(() => {
    return this.unassignedAssemblies().length;
  });

  // Total of all assemblies (assigned + unassigned)
  totalAllAssemblies = computed(() => {
    return this.totalAssignedAssemblies() + this.totalUnassignedAssemblies();
  });

  // Count of completed assemblies
  totalCompletedAssemblies = computed(() => {
    return this.workPackages().reduce((sum, wp) => {
      const completedCount = wp.assemblies.filter((a) => a.status === 'Complete').length;
      return sum + completedCount;
    }, 0);
  });

  // Work packages by status
  wpStatusCounts = computed(() => {
    const wps = this.workPackages();
    return {
      'Not Started': wps.filter((wp) => wp.status === 'Not Started').length,
      'In Progress': wps.filter((wp) => wp.status === 'In Progress').length,
      'In Review': wps.filter((wp) => wp.status === 'In Review').length,
      Complete: wps.filter((wp) => wp.status === 'Complete').length,
      'On Hold': wps.filter((wp) => wp.status === 'On Hold').length,
    };
  });

  // Overall fabrication progress percentage
  overallProgressPercent = computed(() => {
    const total = this.totalAllAssemblies();
    const assigned = this.totalAssignedAssemblies();
    if (total === 0) return 0;
    return Math.round((assigned / total) * 100);
  });

  // Filtered work packages based on search and filters
  filteredWorkPackages = computed(() => {
    let packages = this.workPackages();

    // Search filter
    const searchTerm = this.wpSearchTerm().toLowerCase();
    if (searchTerm) {
      packages = packages.filter(
        (wp) =>
          wp.name.toLowerCase().includes(searchTerm) ||
          wp.description?.toLowerCase().includes(searchTerm) ||
          wp.assignedTo.toLowerCase().includes(searchTerm)
      );
    }

    // Status filter
    const statusFilter = this.wpStatusFilter();
    if (statusFilter !== 'All') {
      packages = packages.filter((wp) => wp.status === statusFilter);
    }

    // Priority filter
    const priorityFilter = this.wpPriorityFilter();
    if (priorityFilter !== 'All') {
      packages = packages.filter((wp) => wp.priority === priorityFilter);
    }

    // Assigned to filter
    const assignedToFilter = this.wpAssignedToFilter();
    if (assignedToFilter !== 'All') {
      packages = packages.filter((wp) => wp.assignedTo === assignedToFilter);
    }

    return packages;
  });

  // Get unique assignees for filter dropdown
  uniqueAssignees = computed(() => {
    const assignees = this.workPackages().map((wp) => wp.assignedTo);
    return Array.from(new Set(assignees)).sort();
  });

  // Computed values
  filteredFiles = computed(() => {
    let files = this.allFiles();

    // Filter by type
    const typeFilter = this.selectedTypeFilter();
    if (typeFilter !== 'all') {
      files = files.filter((f) => f.type === typeFilter);
    }

    // Filter by status
    const statusFilter = this.selectedStatusFilter();
    if (statusFilter !== 'all') {
      files = files.filter((f) => f.status === statusFilter);
    }

    // Filter by archived status
    if (!this.showArchived()) {
      files = files.filter((f) => f.status !== 'archived');
    }

    return files;
  });

  totalModels = computed(() => {
    const proj = this.project();
    return proj ? this.allFiles().length : 0;
  });

  totalWorkPackages = computed(() => {
    return this.workPackages().length;
  });

  completedWorkPackages = computed(() => {
    return this.workPackages().filter(wp => wp.status === 'Complete').length;
  });

  activeWorkPackages = computed(() => {
    return this.workPackages().filter(wp => wp.status === 'In Progress' || wp.status === 'In Review').length;
  });

  progressPercentage = computed(() => this.project()?.completion || 0);
  teamMembers = computed(() => this.project()?.teamSize || 0);

  // Budget information
  budgetAmount = computed(() => this.project()?.budget || 0);
  spentAmount = computed(() => this.project()?.spent || 0);
  budgetRemaining = computed(() => this.budgetAmount() - this.spentAmount());
  budgetPercentage = computed(() => {
    const budget = this.budgetAmount();
    return budget > 0 ? Math.round((this.spentAmount() / budget) * 100) : 0;
  });

  // Project metadata
  projectManager = computed(() => this.project()?.projectManager || 'Unassigned');
  foreman = computed(() => this.project()?.foreman || 'Unassigned');
  priority = computed(() => this.project()?.priority || 'medium');
  projectType = computed(() => this.project()?.projectType || 'Not specified');
  materialType = computed(() => this.project()?.materialType || 'mixed');
  buildingType = computed(() => this.project()?.buildingType || 'Not specified');
  
  // Dates
  createdDate = computed(() => {
    const date = this.project()?.createdAt || this.project()?.startDate;
    return date ? this.formatDate(date) : 'Not available';
  });

  lastModifiedDate = computed(() => {
    const date = this.project()?.lastModifiedAt;
    return date ? this.formatDate(date) : 'Not available';
  });

  // Project tags
  projectTags = computed(() => this.project()?.tags || []);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private dataAccessFacade: DataAccessFacade
  ) {
    // Get slug from route IMMEDIATELY in constructor
    const slug = this.route.snapshot.paramMap.get('slug');
    if (slug) {
      this.projectSlug.set(slug);
    }

    // Initialize mock file sources data
    this.initializeFileSources();

    // Subscribe to loading state
    this.dataAccessFacade.loading$.pipe(takeUntilDestroyed()).subscribe((loading) => {
      this.loading.set(loading);
    });

    // Subscribe to error state
    this.dataAccessFacade.error$.pipe(takeUntilDestroyed()).subscribe((error) => {
      this.error.set(error ? 'Failed to load project data' : null);
    });

    // Subscribe to projects to get project details by slug
    this.dataAccessFacade.projects$.pipe(takeUntilDestroyed()).subscribe((projects) => {
      const currentSlug = this.projectSlug();
      if (currentSlug && projects.length > 0) {
        // Find project by matching slug
        const foundProject = projects.find((p) => projectNameToSlug(p.name) === currentSlug);
        this.project.set(foundProject || null);

        if (!foundProject) {
          this.error.set(`Project "${currentSlug}" not found`);
        }
      }
    });
  }

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');

    if (!slug) {
      this.error.set('No project specified');
      return;
    }

    this.projectSlug.set(slug);
    this.dataAccessFacade.getProjects();
    
    // Initialize mobile viewport detection
    this.initMobileDetection();
  }
  
  ngOnDestroy(): void {
    // Clean up media query listener
    if (this.mediaQuery && this.mediaQueryHandler) {
      this.mediaQuery.removeEventListener('change', this.mediaQueryHandler);
      this.mediaQuery = null;
      this.mediaQueryHandler = null;
    }
  }
  
  /**
   * Initialize mobile viewport detection
   */
  private initMobileDetection(): void {
    if (typeof window === 'undefined') {
      return;
    }
    
    this.mediaQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
    this.isMobileViewport.set(this.mediaQuery.matches);
    
    this.mediaQueryHandler = (e: MediaQueryListEvent) => {
      this.isMobileViewport.set(e.matches);
    };
    
    this.mediaQuery.addEventListener('change', this.mediaQueryHandler);
  }

  // Navigation
  onBackToProjects(): void {
    // Check if we're in sandbox route and navigate accordingly
    // Navigate back to Projects page
    this.router.navigate(['/projects']);
  }

  onNavigateToSettings(): void {
    const proj = this.project();
    if (proj) {
      const slug = projectNameToSlug(proj.name);
      this.router.navigate(['/projects', slug, 'settings']);
    }
  }

  onTabChange(event: CustomEvent<{ previousTab: number; newTab: number }> | number): void {
    // Handle both CustomEvent (from modus-wc-tabs) and direct number
    // Modus 2.0 tabChange event returns { previousTab, newTab } in detail
    const index = typeof event === 'number' ? event : event.detail.newTab;
    const tab = this.tabs()[index];
    if (tab) {
      this.activeTab.set(tab.id as 'corsa-views' | 'models' | 'files' | 'work-packages' | 'activity' | 'settings');
    }
  }

  // Initialize mock file sources
  private initializeFileSources(): void {
    const mockSources: FileSource[] = [
      {
        name: 'trimble-connect',
        displayName: 'Trimble Connect',
        buttonText: 'Upload files to Connect',
        expanded: true,
        folders: [
          {
            id: 'tc-folder-1',
            name: 'Architectural',
            parentFolderId: undefined,
            itemCount: 12,
            uploadDate: '2025-11-01T10:00:00Z',
            uploadedBy: 'John Smith',
          },
          {
            id: 'tc-folder-2',
            name: 'Structural',
            parentFolderId: undefined,
            itemCount: 8,
            uploadDate: '2025-11-02T11:30:00Z',
            uploadedBy: 'Sarah Johnson',
          },
          {
            id: 'tc-folder-3',
            name: 'MEP',
            parentFolderId: undefined,
            itemCount: 15,
            uploadDate: '2025-11-03T09:15:00Z',
            uploadedBy: 'Mike Wilson',
          },
          {
            id: 'tc-folder-1-1',
            name: 'Floor Plans',
            parentFolderId: 'tc-folder-1',
            itemCount: 5,
            uploadDate: '2025-11-04T14:20:00Z',
            uploadedBy: 'John Smith',
          },
          {
            id: 'tc-folder-1-2',
            name: 'Elevations',
            parentFolderId: 'tc-folder-1',
            itemCount: 7,
            uploadDate: '2025-11-05T08:45:00Z',
            uploadedBy: 'Emily Davis',
          },
        ],
        files: [
          // Original Files tab mock data
          {
            id: 'tc-file-1',
            name: 'Building A - Ground Floor.ifc',
            type: 'ifc',
            size: 45800000,
            uploadDate: '2025-11-10T14:30:00Z',
            uploadedBy: 'John Smith',
            version: 'v2.4',
            status: 'active',
            selected: false,
            parentFolderId: 'tc-folder-1',
          },
          {
            id: 'tc-file-2',
            name: 'HVAC System Layout.trb',
            type: 'trb',
            size: 32400000,
            uploadDate: '2025-11-08T09:15:00Z',
            uploadedBy: 'Sarah Johnson',
            version: 'v1.2',
            status: 'active',
            selected: false,
            parentFolderId: 'tc-folder-3',
          },
          {
            id: 'tc-file-3',
            name: 'Structural Model.rvt',
            type: 'rvt',
            size: 87600000,
            uploadDate: '2025-11-01T11:20:00Z',
            uploadedBy: 'Emily Davis',
            version: 'v3.1',
            status: 'active',
            selected: false,
            parentFolderId: 'tc-folder-2',
          },
          {
            id: 'tc-file-4',
            name: 'Floor Plan - Level 1.dwg',
            type: 'dwg',
            size: 12300000,
            uploadDate: '2025-11-05T16:45:00Z',
            uploadedBy: 'Mike Wilson',
            status: 'active',
            selected: false,
            parentFolderId: 'tc-folder-1-1',
          },
          {
            id: 'tc-file-5',
            name: 'Site Plan.pdf',
            type: 'pdf',
            size: 2100000,
            uploadDate: '2025-10-25T13:30:00Z',
            uploadedBy: 'Sarah Johnson',
            status: 'active',
            selected: false,
            parentFolderId: undefined,
          },
          {
            id: 'tc-file-6',
            name: 'Coordination Model.nwd',
            type: 'nwd',
            size: 125000000,
            uploadDate: '2025-11-12T10:00:00Z',
            uploadedBy: 'John Smith',
            version: 'v1.5',
            status: 'active',
            selected: false,
            parentFolderId: 'tc-folder-3',
          },
          {
            id: 'tc-file-7',
            name: 'Building Elevation - North.pdf',
            type: 'pdf',
            size: 3200000,
            uploadDate: '2025-11-06T15:20:00Z',
            uploadedBy: 'Emily Davis',
            status: 'active',
            selected: false,
            parentFolderId: 'tc-folder-1-2',
          },
          {
            id: 'tc-file-8',
            name: 'Electrical Layout.dwg',
            type: 'dwg',
            size: 8900000,
            uploadDate: '2025-11-09T11:10:00Z',
            uploadedBy: 'Mike Wilson',
            status: 'active',
            selected: false,
            parentFolderId: 'tc-folder-3',
          },

          // Files from Models tab (Trimble Connect source)
          {
            id: 'file-001',
            name: 'Building A - Ground Floor.ifc',
            type: 'ifc',
            size: 45800000,
            uploadDate: '2025-11-10T14:30:00Z',
            uploadedBy: 'John Smith',
            version: 'v2.4',
            status: 'active',
            selected: false,
            parentFolderId: undefined,
          },
          {
            id: 'file-002',
            name: 'HVAC System Layout.trb',
            type: 'trb',
            size: 32400000,
            uploadDate: '2025-11-08T09:15:00Z',
            uploadedBy: 'Sarah Johnson',
            version: 'v1.2',
            status: 'active',
            selected: false,
            parentFolderId: undefined,
          },
          {
            id: 'file-005',
            name: 'MEP Coordination.ifc',
            type: 'ifc',
            size: 54200000,
            uploadDate: '2025-10-28T08:00:00Z',
            uploadedBy: 'John Smith',
            version: 'v2.0',
            status: 'active',
            selected: false,
            parentFolderId: undefined,
          },
        ],
      },
      {
        name: 'project-sight',
        displayName: 'ProjectSight',
        buttonText: 'Upload files to ProjectSight',
        expanded: true,
        folders: [
          {
            id: 'ps-folder-1',
            name: 'Submittals',
            parentFolderId: undefined,
            itemCount: 18,
            uploadDate: '2025-10-28T09:00:00Z',
            uploadedBy: 'Sarah Johnson',
          },
          {
            id: 'ps-folder-2',
            name: 'RFIs',
            parentFolderId: undefined,
            itemCount: 24,
            uploadDate: '2025-10-29T10:30:00Z',
            uploadedBy: 'John Smith',
          },
          {
            id: 'ps-folder-3',
            name: 'Shop Drawings',
            parentFolderId: undefined,
            itemCount: 32,
            uploadDate: '2025-10-30T08:15:00Z',
            uploadedBy: 'Mike Wilson',
          },
          {
            id: 'ps-folder-1-1',
            name: 'Mechanical',
            parentFolderId: 'ps-folder-1',
            itemCount: 8,
            uploadDate: '2025-11-01T13:45:00Z',
            uploadedBy: 'Emily Davis',
          },
          {
            id: 'ps-folder-1-2',
            name: 'Electrical',
            parentFolderId: 'ps-folder-1',
            itemCount: 10,
            uploadDate: '2025-11-02T09:30:00Z',
            uploadedBy: 'Sarah Johnson',
          },
        ],
        files: [
          // Original Files tab mock data
          {
            id: 'ps-file-1',
            name: 'RFI-001 - Foundation Details.pdf',
            type: 'pdf',
            size: 4200000,
            uploadDate: '2025-11-11T09:20:00Z',
            uploadedBy: 'John Smith',
            status: 'active',
            selected: false,
            parentFolderId: 'ps-folder-2',
          },
          {
            id: 'ps-file-2',
            name: 'Submittal - HVAC Units.pdf',
            type: 'pdf',
            size: 8500000,
            uploadDate: '2025-11-07T14:15:00Z',
            uploadedBy: 'Sarah Johnson',
            status: 'active',
            selected: false,
            parentFolderId: 'ps-folder-1-1',
          },
          {
            id: 'ps-file-3',
            name: 'Shop Drawing - Structural Steel.dwg',
            type: 'dwg',
            size: 15600000,
            uploadDate: '2025-11-04T11:00:00Z',
            uploadedBy: 'Mike Wilson',
            status: 'active',
            selected: false,
            parentFolderId: 'ps-folder-3',
          },
          {
            id: 'ps-file-4',
            name: 'Electrical Panel Schedule.pdf',
            type: 'pdf',
            size: 1800000,
            uploadDate: '2025-11-03T16:30:00Z',
            uploadedBy: 'Emily Davis',
            status: 'active',
            selected: false,
            parentFolderId: 'ps-folder-1-2',
          },
          {
            id: 'ps-file-5',
            name: 'Plumbing Isometric.dwg',
            type: 'dwg',
            size: 9200000,
            uploadDate: '2025-11-02T10:45:00Z',
            uploadedBy: 'Sarah Johnson',
            status: 'active',
            selected: false,
            parentFolderId: 'ps-folder-3',
          },
          {
            id: 'ps-file-6',
            name: 'Project Specifications.pdf',
            type: 'pdf',
            size: 12400000,
            uploadDate: '2025-10-31T08:00:00Z',
            uploadedBy: 'John Smith',
            status: 'active',
            selected: false,
            parentFolderId: undefined,
          },
          {
            id: 'ps-file-7',
            name: 'RFI-002 - Window Details.pdf',
            type: 'pdf',
            size: 3700000,
            uploadDate: '2025-11-10T13:50:00Z',
            uploadedBy: 'Mike Wilson',
            status: 'active',
            selected: false,
            parentFolderId: 'ps-folder-2',
          },

          // Files from Models tab (Autodesk/Local source -> ProjectSight)
          {
            id: 'file-003',
            name: 'Electrical Plans.dwg',
            type: 'dwg',
            size: 12300000,
            uploadDate: '2025-11-05T16:45:00Z',
            uploadedBy: 'Mike Wilson',
            status: 'active',
            selected: false,
            parentFolderId: undefined,
          },
          {
            id: 'file-004',
            name: 'Structural Model.rvt',
            type: 'rvt',
            size: 87600000,
            uploadDate: '2025-11-01T11:20:00Z',
            uploadedBy: 'Emily Davis',
            version: 'v3.1',
            status: 'active',
            selected: false,
            parentFolderId: undefined,
          },
          {
            id: 'file-006',
            name: 'Site Plan.pdf',
            type: 'pdf',
            size: 2100000,
            uploadDate: '2025-10-25T13:30:00Z',
            uploadedBy: 'Sarah Johnson',
            status: 'archived',
            selected: false,
            parentFolderId: undefined,
          },
        ],
      },
    ];

    this.fileSources.set(mockSources);
  }

  // Settings Management
  onSaveSettings(updatedProject: Partial<Project>): void {
    // TODO: Implement settings save via facade
    if (this.project()) {
      this.project.set({ ...this.project()!, ...updatedProject });
    }
  }

  // Filter actions
  toggleTypeDropdown(): void {
    this.showTypeDropdown.update((v) => !v);
    if (this.showTypeDropdown()) {
      this.showStatusDropdown.set(false);
    }
  }

  toggleStatusDropdown(): void {
    this.showStatusDropdown.update((v) => !v);
    if (this.showStatusDropdown()) {
      this.showTypeDropdown.set(false);
    }
  }

  selectType(value: string): void {
    this.selectedTypeFilter.set(value);
    this.showTypeDropdown.set(false);
  }

  selectStatus(value: string): void {
    this.selectedStatusFilter.set(value);
    this.showStatusDropdown.set(false);
  }

  getTypeLabel(): string {
    const option = this.typeOptions.find((o) => o.value === this.selectedTypeFilter());
    return option?.label || 'All Types';
  }

  getStatusLabel(): string {
    const option = this.statusOptions.find((o) => o.value === this.selectedStatusFilter());
    return option?.label || 'All Status';
  }

  onShowArchivedChange(event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    this.showArchived.set(checkbox.checked);
  }

  // Corsa View actions
  onCorsaViewClick(view: CorsaView): void {
    // TODO: Open view in 3D viewer with models from this view
  }

  onCreateNewView(): void {
    // TODO: Open create view dialog
  }

  /**
   * Get the models to display in a Corsa View card
   * - If ≤3 models: Show all models
   * - If >3 models: Show first 2 models (leave space for +X card)
   * @param view The Corsa View
   * @returns Array of model names to display
   */
  getVisibleModels(view: CorsaView): string[] {
    // If more than 3 models, only show first 2 (to make room for +X card)
    if (view.modelNames.length > 3) {
      return view.modelNames.slice(0, 2);
    }
    // Otherwise show all models (1-3)
    return view.modelNames;
  }

  /**
   * Get the count of additional models not displayed
   * @param view The Corsa View
   * @returns Number of additional models beyond the first 2
   */
  getAdditionalModelCount(view: CorsaView): number {
    // If more than 3, show count of models beyond first 2
    return Math.max(0, view.modelNames.length - 2);
  }

  /**
   * Check if a Corsa View has more than 3 models (needs +X indicator)
   * @param view The Corsa View
   * @returns True if more than 3 models
   */
  hasMoreModels(view: CorsaView): boolean {
    return view.modelNames.length > 3;
  }

  // File selection actions
  onFileCardClick(file: ProjectFile): void {
    const files = this.allFiles();
    const updatedFiles = files.map((f) => (f.id === file.id ? { ...f, selected: !f.selected } : f));
    this.allFiles.set(updatedFiles);
  }

  // Toggle file selection in Files tab
  onFilesTabFileClick(file: FileItem, sourceName: 'trimble-connect' | 'project-sight'): void {
    const sources = this.fileSources();
    const updatedSources = sources.map((source) => {
      if (source.name === sourceName) {
        return {
          ...source,
          files: source.files.map((f) => (f.id === file.id ? { ...f, selected: !f.selected } : f)),
        };
      }
      return source;
    });
    this.fileSources.set(updatedSources);
  }

  // Load selected 3D models into 3D viewer
  onLoadSelectedModelsIn3D(): void {
    const model3DTypes = ['ifc', 'rvt', 'trb', 'nwd', 'nwc', 'skp', 'fbx', 'obj', 'dae', 'stl', '3ds'];
    const selectedModels: FileItem[] = [];
    this.fileSources().forEach((source) => {
      selectedModels.push(...source.files.filter((f) => f.selected && model3DTypes.includes(f.type)));
    });
    // TODO: Open 3D viewer with selected models
  }

  // Open selected documents in reader
  onOpenSelectedDocumentsInReader(): void {
    const model3DTypes = ['ifc', 'rvt', 'trb', 'nwd', 'nwc', 'skp', 'fbx', 'obj', 'dae', 'stl', '3ds'];
    const selectedDocs: FileItem[] = [];
    this.fileSources().forEach((source) => {
      selectedDocs.push(...source.files.filter((f) => f.selected && !model3DTypes.includes(f.type)));
    });
    // TODO: Open document reader with selected files
  }

  // Clear all selections in Files tab
  onClearFileSelections(): void {
    const sources = this.fileSources();
    const updatedSources = sources.map((source) => ({
      ...source,
      files: source.files.map((f) => ({ ...f, selected: false })),
    }));
    this.fileSources.set(updatedSources);
  }

  selectedFilesCount = computed(() => {
    return this.allFiles().filter((f) => f.selected).length;
  });

  // Selected files count for Files tab (across all sources)
  selectedFilesInFilesTab = computed(() => {
    return this.fileSources().reduce((count, source) => {
      return count + source.files.filter((f) => f.selected).length;
    }, 0);
  });

  // View 3D model for an assembly
  onViewModel(assembly: Assembly): void {
    console.log('View 3D model for assembly:', assembly);
    // TODO: Open 3D viewer with the specific assembly model
  }

  // Count selected 3D models (IFC, RVT, TRB, NWD, NWC, SKP, FBX, OBJ, DAE, STL, 3DS)
  selected3DModels = computed(() => {
    const model3DTypes = ['ifc', 'rvt', 'trb', 'nwd', 'nwc', 'skp', 'fbx', 'obj', 'dae', 'stl', '3ds'];
    return this.fileSources().reduce((count, source) => {
      return count + source.files.filter((f) => f.selected && model3DTypes.includes(f.type)).length;
    }, 0);
  });

  // Count selected documents (PDFs, DWGs, etc - non-3D files)
  selectedDocuments = computed(() => {
    const model3DTypes = ['ifc', 'rvt', 'trb', 'nwd', 'nwc', 'skp', 'fbx', 'obj', 'dae', 'stl', '3ds'];
    return this.fileSources().reduce((count, source) => {
      return count + source.files.filter((f) => f.selected && !model3DTypes.includes(f.type)).length;
    }, 0);
  });

  onLoadSelectedModels(): void {
    const selected = this.allFiles().filter((f) => f.selected);
    // TODO: Load selected models
  }

  onImportFiles(): void {
    // TODO: Open file import dialog
  }

  // Utility methods
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  formatDate(date: string | Date): string {
    if (!date) return 'N/A';
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  // Map priority text to Modus badge color
  getPriorityBadgeColor(priority: string | undefined): string {
    if (!priority) return 'tertiary';
    const p = priority.toLowerCase();
    if (p === 'high' || p === 'urgent' || p === 'critical') return 'danger';
    if (p === 'medium' || p === 'normal') return 'warning';
    if (p === 'low') return 'tertiary';
    return 'secondary';
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  getFileTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      ifc: 'IFC',
      trb: 'TRB',
      rvt: 'Revit',
      dwg: 'AutoCAD',
      pdf: 'PDF',
    };
    return labels[type] || type.toUpperCase();
  }

  getSourceBadge(source: string): { label: string; color: string } {
    const badges: Record<string, { label: string; color: string }> = {
      'trimble-connect': { label: 'Trimble Connect', color: 'primary' },
      autodesk: { label: 'Autodesk', color: 'tertiary' },
      local: { label: 'Local Upload', color: 'secondary' },
    };
    return badges[source] || { label: source, color: 'secondary' };
  }

  // ===== Files Tab Methods =====

  // Toggle accordion expansion
  toggleAccordion(sourceName: 'trimble-connect' | 'project-sight'): void {
    const sources = this.fileSources();
    const updated = sources.map((source) =>
      source.name === sourceName ? { ...source, expanded: !source.expanded } : source
    );
    this.fileSources.set(updated);
  }

  // Get filtered files and folders for a source
  getFilteredItems(source: FileSource): { files: FileItem[]; folders: FolderItem[] } {
    const selectedTypes = this.selectedFileTypes();

    // Get the current folder ID for this specific source
    const currentFolderId =
      source.name === 'trimble-connect' ? this.trimbleConnectFolderId() : this.projectSightFolderId();

    // Filter folders by current parent (or show root folders)
    let folders =
      currentFolderId !== null
        ? source.folders.filter((folder) => folder.parentFolderId === currentFolderId)
        : source.folders.filter((folder) => folder.parentFolderId === undefined);

    // Filter files by current parent (or show root files)
    let files =
      currentFolderId !== null
        ? source.files.filter((file) => file.parentFolderId === currentFolderId)
        : source.files.filter((file) => file.parentFolderId === undefined);

    // Apply file type filter if any types are selected
    if (selectedTypes.length > 0) {
      files = files.filter((file) => selectedTypes.includes(file.type));
    }

    return { files, folders };
  }

  // Navigate into a folder
  onFolderClick(folder: FolderItem, sourceName: 'trimble-connect' | 'project-sight'): void {
    if (sourceName === 'trimble-connect') {
      this.trimbleConnectFolderId.set(folder.id);
      const breadcrumbs = this.trimbleConnectBreadcrumbs();
      breadcrumbs.push({ id: folder.id, name: folder.name });
      this.trimbleConnectBreadcrumbs.set([...breadcrumbs]);
    } else {
      this.projectSightFolderId.set(folder.id);
      const breadcrumbs = this.projectSightBreadcrumbs();
      breadcrumbs.push({ id: folder.id, name: folder.name });
      this.projectSightBreadcrumbs.set([...breadcrumbs]);
    }
  }

  // Navigate via breadcrumb
  onBreadcrumbClick(index: number, sourceName: 'trimble-connect' | 'project-sight'): void {
    if (sourceName === 'trimble-connect') {
      if (index === -1) {
        // Clicked root - go back to root
        this.trimbleConnectFolderId.set(null);
        this.trimbleConnectBreadcrumbs.set([]);
      } else {
        // Clicked a breadcrumb - navigate to that level
        const breadcrumbs = this.trimbleConnectBreadcrumbs();
        const targetBreadcrumb = breadcrumbs[index];
        this.trimbleConnectFolderId.set(targetBreadcrumb.id);
        this.trimbleConnectBreadcrumbs.set(breadcrumbs.slice(0, index + 1));
      }
    } else {
      if (index === -1) {
        // Clicked root - go back to root
        this.projectSightFolderId.set(null);
        this.projectSightBreadcrumbs.set([]);
      } else {
        // Clicked a breadcrumb - navigate to that level
        const breadcrumbs = this.projectSightBreadcrumbs();
        const targetBreadcrumb = breadcrumbs[index];
        this.projectSightFolderId.set(targetBreadcrumb.id);
        this.projectSightBreadcrumbs.set(breadcrumbs.slice(0, index + 1));
      }
    }
  }

  // Check if we're browsing inside this source
  isInSource(sourceName: 'trimble-connect' | 'project-sight'): boolean {
    const result =
      sourceName === 'trimble-connect'
        ? this.trimbleConnectBreadcrumbs().length > 0
        : this.projectSightBreadcrumbs().length > 0;
    return result;
  }

  // Get breadcrumbs for a specific source
  getBreadcrumbs(sourceName: 'trimble-connect' | 'project-sight'): { id: string; name: string }[] {
    return sourceName === 'trimble-connect' ? this.trimbleConnectBreadcrumbs() : this.projectSightBreadcrumbs();
  }

  // Toggle file type selection (multi-select)
  toggleFileType(type: string): void {
    const selected = this.selectedFileTypes();
    if (selected.includes(type)) {
      this.selectedFileTypes.set(selected.filter((t) => t !== type));
    } else {
      this.selectedFileTypes.set([...selected, type]);
    }
  }

  // Check if file type is selected
  isFileTypeSelected(type: string): boolean {
    return this.selectedFileTypes().includes(type);
  }

  // Clear all file type filters
  clearFileTypeFilters(): void {
    this.selectedFileTypes.set([]);
  }

  // Get file type filter label
  getFileTypeFilterLabel(): string {
    const count = this.selectedFileTypes().length;
    if (count === 0) return 'All Types';
    if (count === 1) {
      const type = this.selectedFileTypes()[0];
      const option = this.fileTypeOptions.find((o) => o.value === type);
      return option?.label || type.toUpperCase();
    }
    return `${count} Types Selected`;
  }

  // Toggle file type dropdown
  toggleFileTypeDropdown(): void {
    this.showFileTypeDropdown.update((v) => !v);
  }

  // Close dropdowns when clicking outside
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;

    // Check if click is outside file type dropdown
    if (this.showFileTypeDropdown()) {
      const clickedInsideFileTypeDropdown = target.closest('.custom-dropdown');
      if (!clickedInsideFileTypeDropdown) {
        this.showFileTypeDropdown.set(false);
      }
    }

    // Check if click is outside type dropdown (Models tab)
    if (this.showTypeDropdown()) {
      const clickedInsideTypeDropdown = target.closest('.custom-dropdown');
      if (!clickedInsideTypeDropdown) {
        this.showTypeDropdown.set(false);
      }
    }

    // Check if click is outside status dropdown (Models tab)
    if (this.showStatusDropdown()) {
      const clickedInsideStatusDropdown = target.closest('.custom-dropdown');
      if (!clickedInsideStatusDropdown) {
        this.showStatusDropdown.set(false);
      }
    }
  }

  // Import files for a specific source
  onImportFromSource(sourceName: 'trimble-connect' | 'project-sight'): void {
    // TODO: Open import dialog for specific source
  }

  // Get file icon based on type
  getFileIcon(type: string): string {
    // 3D Model types get special icons
    const modelIcons: Record<string, string> = {
      ifc: 'cube',
      trb: 'cube',
      rvt: 'apartment',
      nwd: 'view_in_ar',
      nwc: 'view_in_ar',
      skp: 'view_in_ar',
      fbx: 'view_in_ar',
      obj: 'view_in_ar',
      dae: 'view_in_ar',
      stl: 'view_in_ar',
      '3ds': 'view_in_ar',
    };

    // Return model icon if it's a 3D model, otherwise use generic 'file' icon for all documents
    return modelIcons[type] || 'file';
  }

  // Computed: Total file count across all sources
  totalFilesCount = computed(() => {
    return this.fileSources().reduce((sum, source) => sum + source.files.length, 0);
  });

  // Computed: Filtered file count
  filteredFilesCount = computed(() => {
    const sources = this.fileSources();
    const selectedTypes = this.selectedFileTypes();

    if (selectedTypes.length === 0) {
      return this.totalFilesCount();
    }

    return sources.reduce((sum, source) => {
      const filtered = source.files.filter((file) => selectedTypes.includes(file.type));
      return sum + filtered.length;
    }, 0);
  });

  // ===== Work Packages Methods =====

  onCreateWorkPackage(): void {
    console.log('Create new work package');
    // TODO: Open work package creation modal
  }

  toggleWorkPackage(wp: WorkPackage): void {
    this.workPackages.update((packages) => packages.map((p) => (p.id === wp.id ? { ...p, expanded: !p.expanded } : p)));
  }

  toggleUnassignedAccordion(): void {
    this.unassignedExpanded.update((val) => !val);
  }

  getWorkPackageStatusColor(status: WorkPackage['status']): 'primary' | 'secondary' | 'success' | 'warning' | 'danger' {
    const colorMap: Record<WorkPackage['status'], 'primary' | 'secondary' | 'success' | 'warning' | 'danger'> = {
      'Not Started': 'secondary',
      'In Progress': 'primary',
      'In Review': 'warning',
      Complete: 'success',
      'On Hold': 'danger',
    };
    return colorMap[status];
  }

  getAssemblyStatusColor(status?: Assembly['status']): 'primary' | 'secondary' | 'success' | 'warning' | 'danger' {
    if (!status) return 'secondary';
    const colorMap: Record<
      NonNullable<Assembly['status']>,
      'primary' | 'secondary' | 'success' | 'warning' | 'danger'
    > = {
      'Not Started': 'secondary',
      'In Fab': 'primary',
      QA: 'warning',
      Complete: 'success',
    };
    return colorMap[status];
  }

  // ===== Work Package Filter Methods =====

  onWpSearchChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.wpSearchTerm.set(input.value);
  }

  onWpSearchInputChange(event: any): void {
    const value = event?.target?.value ?? '';
    this.wpSearchTerm.set(value);
  }

  onWpStatusFilterChange(status: WorkPackage['status'] | 'All'): void {
    this.wpStatusFilter.set(status);
    this.showWpStatusDropdown.set(false);
  }

  onWpPriorityFilterChange(priority: 'All' | 'High' | 'Medium' | 'Low'): void {
    this.wpPriorityFilter.set(priority);
    this.showWpPriorityDropdown.set(false);
  }

  onWpAssignedToFilterChange(assignee: string): void {
    this.wpAssignedToFilter.set(assignee);
    this.showWpAssignedToDropdown.set(false);
  }

  toggleWpStatusDropdown(): void {
    this.showWpStatusDropdown.update((v) => !v);
    this.showWpPriorityDropdown.set(false);
    this.showWpAssignedToDropdown.set(false);
  }

  toggleWpPriorityDropdown(): void {
    this.showWpPriorityDropdown.update((v) => !v);
    this.showWpStatusDropdown.set(false);
    this.showWpAssignedToDropdown.set(false);
  }

  toggleWpAssignedToDropdown(): void {
    this.showWpAssignedToDropdown.update((v) => !v);
    this.showWpStatusDropdown.set(false);
    this.showWpPriorityDropdown.set(false);
  }

  clearWpFilters(): void {
    this.wpSearchTerm.set('');
    this.wpStatusFilter.set('All');
    this.wpPriorityFilter.set('All');
    this.wpAssignedToFilter.set('All');
  }

  hasActiveWpFilters = computed(() => {
    return (
      this.wpSearchTerm() !== '' ||
      this.wpStatusFilter() !== 'All' ||
      this.wpPriorityFilter() !== 'All' ||
      this.wpAssignedToFilter() !== 'All'
    );
  });

  // ============================================================
  // Toolbar Panel Event Handlers
  // ============================================================
  
  onToolbarPanelOpened(): void {
    this.toolbarPanelClosing.set(false);
    this.toolbarPanelOpen.set(true);
  }

  onToolbarPanelClosing(): void {
    this.toolbarPanelClosing.set(true);
    this.toolbarPanelOpen.set(false);
  }

  onToolbarPanelClosed(): void {
    this.toolbarPanelClosing.set(false);
    this.toolbarPanelOpen.set(false);
  }

  onToolbarPanelResizeChanged(event: { width?: number; height?: number; layout: string }): void {
    if (event.width) {
      this.toolbarPanelWidth.set(event.width);
    }
  }
}
