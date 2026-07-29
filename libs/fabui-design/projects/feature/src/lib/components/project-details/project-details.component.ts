import { animate, style, transition, trigger } from '@angular/animations';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  HostListener,
  Inject,
  OnInit,
  OnDestroy,
  signal,
  viewChild,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import {
  DataAccessFacade,
  DashboardModelContextService,
  NavigationOriginService,
  Project,
  WpFocusContextService,
} from '@hcworkspace/fabui-design/shared/data-access';
import { ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { TRIMBLE_CONNECT_API_URI } from '@hcworkspace/shared/platform/tokens';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import {
  ModusWcButtonComponent,
  ModusWcButtonGroupComponent,
  ModusWcTextInputComponent,
  ModusWcBadgeComponent,
  ModusWcIconComponent,
  ModusWcTabsComponent,
  ModusWcCheckboxComponent,
  ModusWcLoaderComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { CountBadgeComponent, LabelBadgeComponent, MOBILE_BREAKPOINT } from '@hcworkspace/fabui-design/shared/feature';
import { ProjectDetailsToolbarPanelComponent } from './project-details-toolbar-panel/project-details-toolbar-panel.component';
import { ProjectDashboardComponent, DashboardModel } from './project-dashboard/project-dashboard.component';
import { resolveProjectDashboardWpFocusAction } from './project-details-wp-focus.util';
import {
  WorkPackagesComponent,
  CreateWorkPackageFormData,
  CreatedFor3DEvent,
} from '@hcworkspace/fabui-design/work-packages/feature';
import {
  WorkPackagesService,
  WorkPackage as WpWorkPackage,
  CreateWorkPackagePayload,
  WorkPackageFilter,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import {
  FeatureVisibilityService,
  formatFilterCountAriaLabel,
  formatFilterCountDisplay,
} from '@hcworkspace/fabui-design/shared/util';
import { BomGridComponent, BOMItem, generateMockBOMData } from '@hcworkspace/fabui-design/viewer-3d/feature';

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

// Filter option interface
interface FilterOption {
  label: string;
  value: string;
}

@Component({
  selector: 'fabui-project-details',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcButtonGroupComponent,
    ModusWcBadgeComponent,
    ModusWcIconComponent,
    ModusWcTextInputComponent,
    ModusWcTabsComponent,
    ModusWcCheckboxComponent,
    ModusWcLoaderComponent,
    CountBadgeComponent,
    LabelBadgeComponent,
    ProjectDetailsToolbarPanelComponent,
    ProjectDashboardComponent,
    WorkPackagesComponent,
    BomGridComponent,
  ],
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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDetailsComponent implements OnInit, OnDestroy {
  readonly formatFilterCountDisplay = formatFilterCountDisplay;
  readonly formatFilterCountAriaLabel = formatFilterCountAriaLabel;
  private workPackagesService = inject(WorkPackagesService);
  private toastService = inject(MepToastService);
  private destroyRef = inject(DestroyRef);
  private featureVisibility = inject(FeatureVisibilityService);

  // Toolbar Panel
  toolbarPanel = viewChild<ProjectDetailsToolbarPanelComponent>('toolbarPanel');
  toolbarPanelOpen = signal<boolean>(false);
  toolbarPanelClosing = signal<boolean>(false);
  toolbarPanelWidth = signal<number>(320);
  readonly toolbarWidth = 48;

  /** WP being edited in the create-wp panel view (null = create mode) */
  wpEditTarget = signal<WpWorkPackage | null>(null);

  /** Active filter for the embedded work packages component */
  wpFilter = signal<WorkPackageFilter>({});

  /** Count of active WP filter criteria (drives badge on filter toolbar button) */
  wpActiveFilterCount = computed(() => {
    const f = this.wpFilter();
    let count = 0;
    if (f.statuses?.length) count += f.statuses.length;
    if (f.materials?.length) count += f.materials.length;
    if (f.workshopSlugs?.length) count += f.workshopSlugs.length;
    if (f.dueDateRange) count += 1;
    if (f.searchTerm) count += 1;
    if (f.isReleasedToShop !== undefined) count += 1;
    if (f.isAssigned !== undefined) count += 1;
    if (f.groupNames?.length) count += f.groupNames.length;
    if (f.projectIds?.length) count += f.projectIds.length;
    if (f.tags?.length) count += f.tags.length;
    if (f.workAreaSlugs?.length) count += f.workAreaSlugs.length;
    return count;
  });

  // Mobile viewport detection
  isMobileViewport = signal<boolean>(false);
  private mediaQuery: MediaQueryList | null = null;
  private mediaQueryHandler: ((e: MediaQueryListEvent) => void) | null = null;

  // State
  projectId = signal<string>('');
  project = signal<Project | null>(null);
  loading = signal(true); // Start as true to prevent flash while loading
  error = signal<string | null>(null);
  activeTab = signal<
    'dashboard' | 'corsa-views' | 'models' | 'files' | 'work-packages' | 'bom' | 'activity' | 'settings'
  >('dashboard');

  // Feature flags
  readonly showDashboardTab = this.featureVisibility.isVisible('projectDetailsDashboard');
  readonly showCorsaViews = this.featureVisibility.isVisible('projectDetailsCorsaViews');
  readonly showFilesTab = this.featureVisibility.isVisible('projectDetailsFilesTab');
  readonly showWorkPackagesTab = this.featureVisibility.isVisible('projectDetailsWorkPackages');
  readonly showBomTab = this.featureVisibility.isVisible('projectDetailsBomTab');
  readonly showActivityTab = this.featureVisibility.isVisible('projectDetailsActivityTab');
  readonly showProjectSettings = this.featureVisibility.isVisible('projectSettings');
  readonly showProjectEdit = this.featureVisibility.isVisible('projectDetailsEdit');
  readonly showProjectInfoPanel = this.featureVisibility.isVisible('projectDetailsInfoPanel');
  readonly showWorkPackagesCreate = this.featureVisibility.isVisible('workPackagesCreate');
  readonly showWorkPackagesFilterToolbar = this.featureVisibility.isVisible('workPackagesFilterToolbar');
  showViewToggle = signal(true); // Show view toggle (grid/list)

  // Tabs configuration for modus-wc-tabs
  tabs = computed(() => {
    const tabList: { id: string; label: string }[] = [];
    if (this.showDashboardTab()) {
      tabList.push({ id: 'dashboard', label: 'Dashboard' });
    }
    if (this.showCorsaViews()) {
      tabList.push({ id: 'corsa-views', label: 'Corsa Views' });
    }
    if (this.showFilesTab()) {
      tabList.push({ id: 'files', label: 'Files' });
    }
    if (this.showWorkPackagesTab()) {
      tabList.push({ id: 'work-packages', label: 'Work Packages' });
    }
    if (this.showBomTab()) {
      tabList.push({ id: 'bom', label: 'Bill of Materials' });
    }
    if (this.showActivityTab()) {
      tabList.push({ id: 'activity', label: 'Activity' });
    }
    return tabList;
  });

  activeTabIndex = computed(() => {
    const currentTab = this.activeTab();
    const index = this.tabs().findIndex((t) => t.id === currentTab);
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

  // Work packages stats from the service (for sidebar)
  private projectWorkPackages = signal<WpWorkPackage[]>([]);

  // Read-only BOM tab data (prototype seed data)
  private readonly bomMockData = generateMockBOMData(1000);
  readonly bomItems = signal<BOMItem[]>(this.bomMockData.items);
  readonly bomWorkPackages = signal(this.bomMockData.workPackages);
  readonly bomSpools = signal(this.bomMockData.spools);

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

  totalModels = computed(() => this.dashboardModels().length);

  totalWorkPackages = computed(() => {
    return this.projectWorkPackages().length;
  });

  completedWorkPackages = computed(() => {
    return this.projectWorkPackages().filter((wp) => wp.status === 'Completed').length;
  });

  activeWorkPackages = computed(() => {
    return this.projectWorkPackages().filter((wp) => wp.status === 'In Progress' || wp.isAtRisk).length;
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
    const p = this.project();
    const date = p?.createInfo?.timestamp ?? p?.startDate;
    return date ? this.formatDate(date) : 'Not available';
  });

  lastModifiedDate = computed(() => {
    const p = this.project();
    const date = p?.updateInfo?.timestamp;
    return date ? this.formatDate(date) : 'Not available';
  });

  // Project tags
  projectTags = computed(() => this.project()?.tags || []);

  // Dashboard: all non-complete work packages sorted by priority (ascending = highest first)
  recentWorkPackages = computed(() => {
    return [...this.projectWorkPackages()].sort((a, b) => a.priority - b.priority);
  });

  // Dashboard: Trimble Connect model files loaded from the project's TC project
  dashboardModels = signal<DashboardModel[]>([]);
  loadingModels = signal(false);
  private dashboardThumbnailBlobUrls = new Set<string>();

  private tcProjectsService = inject(ProjectsService);
  private dashboardModelContext = inject(DashboardModelContextService);
  private navigationOrigin = inject(NavigationOriginService);
  private wpFocusContext = inject(WpFocusContextService);

  /** The real Trimble Connect project UUID resolved during model loading */
  resolvedTcProjectId = signal<string | null>(null);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private dataAccessFacade: DataAccessFacade,
    private httpClient: HttpClient,
    @Inject(TRIMBLE_CONNECT_API_URI) private connectURI: string
  ) {
    // Get id from route IMMEDIATELY in constructor
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.projectId.set(id);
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

    // Subscribe to projects to get project details by id
    this.dataAccessFacade.projects$.pipe(takeUntilDestroyed()).subscribe((projects) => {
      const currentId = this.projectId();
      if (currentId && projects.length > 0) {
        const foundProject = projects.find((p) => p.id === currentId);
        this.project.set(foundProject || null);

        if (foundProject) {
          this.loadProjectWorkPackages(foundProject.id);
          this.loadProjectModels();
        } else {
          this.error.set(`Project "${currentId}" not found`);
        }
      }
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.error.set('No project specified');
      return;
    }

    this.projectId.set(id);
    this.applyTabFromRouteQueryParams();
    this.dataAccessFacade.getProjects();

    // Initialize mobile viewport detection
    this.initMobileDetection();
  }

  /** Restore tab when returning from viewer/focus via `?tab=` (see NavigationOriginService). */
  private applyTabFromRouteQueryParams(): void {
    const raw = this.route.snapshot.queryParamMap.get('tab');
    if (!raw) {
      return;
    }
    const allowed: readonly string[] = [
      'dashboard',
      'corsa-views',
      'models',
      'files',
      'work-packages',
      'bom',
      'activity',
      'settings',
    ];
    if (!allowed.includes(raw)) {
      return;
    }
    if (
      (raw === 'dashboard' && !this.showDashboardTab()) ||
      (raw === 'corsa-views' && !this.showCorsaViews()) ||
      (raw === 'files' && !this.showFilesTab()) ||
      (raw === 'work-packages' && !this.showWorkPackagesTab()) ||
      (raw === 'bom' && !this.showBomTab()) ||
      (raw === 'activity' && !this.showActivityTab())
    ) {
      return;
    }
    this.activeTab.set(
      raw as 'dashboard' | 'corsa-views' | 'models' | 'files' | 'work-packages' | 'bom' | 'activity' | 'settings'
    );
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  ngOnDestroy(): void {
    // Clean up media query listener
    if (this.mediaQuery && this.mediaQueryHandler) {
      this.mediaQuery.removeEventListener('change', this.mediaQueryHandler);
      this.mediaQuery = null;
      this.mediaQueryHandler = null;
    }
    this.revokeDashboardThumbnailBlobUrls();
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
    if (!this.showProjectSettings()) return;
    const proj = this.project();
    if (proj) {
      this.router.navigate(['/projects', proj.id, 'settings']);
    }
  }

  onSwitchToWorkPackagesTab(): void {
    if (!this.showWorkPackagesTab()) return;
    this.activeTab.set('work-packages');
  }

  onNoNewModelsFound(): void {
    this.toastService.info('No new models found — Corsa is up to date.');
  }

  onOpenWorkPackageInViewerFromDashboard(wp: WpWorkPackage): void {
    const action = resolveProjectDashboardWpFocusAction(this.featureVisibility.isVisible('focus')(), this.project());

    if (action.type === 'hidden') {
      this.toastService.info('Focus workflow is hidden in the current visibility profile');
      return;
    }
    if (action.type === 'no-project') {
      return;
    }

    this.wpFocusContext.navigateWorkPackageToFocusPage(
      wp,
      action.parentRef,
      this.router,
      this.toastService,
      action.returnTarget
    );
  }

  onOpenViewerFromDashboard(): void {
    const proj = this.project();
    if (proj) {
      this.navigationOrigin.setReturnTarget(['/projects', proj.id], {
        tab: 'dashboard',
      });
    } else {
      this.navigationOrigin.setReturnTarget(['/projects']);
    }
    const tcId = proj?.trimbleConnect?.projectId;
    if (tcId) {
      this.router.navigate(['/viewer-3d'], {
        queryParams: { projectId: tcId },
      });
    } else {
      this.router.navigate(['/viewer-3d']);
    }
  }

  onOpenModelFromDashboard(model: DashboardModel): void {
    const tcProjectId = this.resolvedTcProjectId();
    if (!tcProjectId) return;

    const proj = this.project();
    if (proj) {
      this.navigationOrigin.setReturnTarget(['/projects', proj.id], {
        tab: 'dashboard',
      });
    } else {
      this.navigationOrigin.setReturnTarget(['/projects']);
    }

    this.dashboardModelContext.setContext({
      trimbleConnectProjectId: tcProjectId,
      modelId: model.id,
      modelName: model.name,
      skipPostLoadFit: true,
    });

    this.router.navigate(['/viewer-3d'], {
      queryParams: { dashboardModel: 'true', skipPostLoadFit: 'true' },
    });
  }

  onTabChange(event: CustomEvent<{ previousTab: number; newTab: number }> | number): void {
    // Handle both CustomEvent (from modus-wc-tabs) and direct number
    // Modus 2.0 tabChange event returns { previousTab, newTab } in detail
    const index = typeof event === 'number' ? event : event.detail.newTab;
    const tab = this.tabs()[index];
    if (tab) {
      this.activeTab.set(
        tab.id as 'dashboard' | 'corsa-views' | 'models' | 'files' | 'work-packages' | 'bom' | 'activity' | 'settings'
      );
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

  // ===== Work Packages Data Loading =====

  private loadProjectWorkPackages(projectId: string): void {
    this.workPackagesService
      .getWorkPackages({ projectId })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((wps) => this.projectWorkPackages.set(wps));
  }

  private readonly MODEL_EXTENSIONS = [
    '.ifc',
    '.trb',
    '.rvt',
    '.nwd',
    '.nwc',
    '.dwg',
    '.dxf',
    '.skp',
    '.fbx',
    '.obj',
    '.stl',
  ];
  private readonly CONVERSION_EXTENSIONS = ['ifc', 'rvt', 'skp'];

  // The real TC project name to find - all dashboard model sections use this project's files
  private readonly PROTOTYPE_TC_PROJECT_NAME = 'Downtown Office Complex';

  private modelsLoadInitiated = false;

  /**
   * Loads models by:
   * 1. Fetching the real TC project list to find "Downtown Office Complex" by name
   * 2. Using its real UUID to fetch files directly via ProjectsService (no NgRx store mutation)
   * 3. Loading thumbnails in the background for each model file
   */
  private loadProjectModels(): void {
    if (this.modelsLoadInitiated) return;
    this.modelsLoadInitiated = true;
    this.loadingModels.set(true);

    // Step 1: Get all TC projects to find the real UUID for "Downtown Office Complex"
    this.tcProjectsService
      .getAllProjects()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (tcProjects) => {
          const target = tcProjects.find((p) =>
            p.name?.toLowerCase().includes(this.PROTOTYPE_TC_PROJECT_NAME.toLowerCase())
          );

          if (!target) {
            this.loadingModels.set(false);
            return;
          }

          this.resolvedTcProjectId.set(target.id);

          // Step 2: Fetch files for the found TC project directly (bypasses NgRx store)
          this.tcProjectsService
            .getFilesAndFolders(target.id)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
              next: (result) => {
                const modelFiles = (result.items || []).filter((file) => {
                  if (file.tp?.toLowerCase() !== 'file') return false;
                  const name = (file.nm || '').toLowerCase();
                  return this.MODEL_EXTENSIONS.some((ext) => name.endsWith(ext));
                });

                const models: DashboardModel[] = modelFiles.map((file) => ({
                  id: file.id,
                  name: file.nm || 'Unnamed',
                  fileType: (file.nm || '').split('.').pop()?.toLowerCase() || '',
                  size: (file as any).sz || 0,
                }));

                this.dashboardModels.set(models);
                this.loadingModels.set(false);

                // Step 3: Load thumbnails in background (skip files needing conversion — they use the gradient placeholder)
                for (const model of models) {
                  if (!this.CONVERSION_EXTENSIONS.includes(model.fileType)) {
                    this.loadModelThumbnail(model.id);
                  }
                }
              },
              error: () => this.loadingModels.set(false),
            });
        },
        error: () => this.loadingModels.set(false),
      });
  }

  /**
   * Loads a dashboard model thumbnail. The Trimble Connect `tokenThumburl=true` response
   * contains a `/data/{id}/{token}` URL that still requires session auth; we fetch the
   * binary through HttpClient (auth interceptor attaches the bearer token) and wrap it in
   * an object URL so an `<img>` tag can render it without needing credentials of its own.
   */
  private loadModelThumbnail(fileId: string): void {
    this.httpClient
      .get<{ id: string; versionId: string; thumbnailUrl: string[] }>(
        `${this.connectURI}/files/${fileId}?tokenThumburl=true`
      )
      .pipe(
        switchMap((response) => {
          const signedUrl = response?.thumbnailUrl?.[0];
          if (!signedUrl) return EMPTY;
          return this.httpClient.get(signedUrl, { responseType: 'blob' });
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (blob) => {
          if (!blob) return;
          const blobUrl = URL.createObjectURL(blob);
          this.dashboardModels.update((models) =>
            models.map((m) => {
              if (m.id !== fileId) return m;
              if (m.thumbnailUrl?.startsWith('blob:')) {
                URL.revokeObjectURL(m.thumbnailUrl);
              }
              return { ...m, thumbnailUrl: blobUrl };
            })
          );
          this.dashboardThumbnailBlobUrls.add(blobUrl);
        },
        error: () => {
          /* thumbnail not available */
        },
      });
  }

  private revokeDashboardThumbnailBlobUrls(): void {
    for (const url of this.dashboardThumbnailBlobUrls) {
      URL.revokeObjectURL(url);
    }
    this.dashboardThumbnailBlobUrls.clear();
  }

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

  // ============================================================
  // Embedded Work Package Create/Edit (via toolbar panel)
  // ============================================================

  onWpFilterChange(filter: WorkPackageFilter): void {
    this.wpFilter.set(filter);
  }

  onWpCreateRequested(proj: Project): void {
    this.wpEditTarget.set(null);
    this.toolbarPanel()?.reopenCreateWp();
  }

  onWpEditRequested(proj: Project, wp: WpWorkPackage): void {
    this.wpEditTarget.set(wp);
    this.toolbarPanel()?.reopenCreateWp();
  }

  onEmbeddedWpCreated(formData: CreateWorkPackageFormData): void {
    const payload: CreateWorkPackagePayload = {
      projectId: formData.projectId,
      name: formData.name,
      status: formData.status,
      dueDate: formData.dueDate,
      vdcDueDate: formData.vdcDueDate || undefined,
      fabricationStartDate: formData.fabricationStartDate || undefined,
      description: formData.description || undefined,
      tags: formData.tags.length > 0 ? formData.tags : undefined,
      workshopSlug: formData.workshopSlug || undefined,
    };

    this.workPackagesService
      .createWorkPackage(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((created) => {
        this.toolbarPanel()?.close();
        this.toastService.success(`Work package "${created.name}" created`);
        this.loadProjectWorkPackages(this.projectId());
      });
  }

  onEmbeddedWpUpdated(event: { id: string; data: CreateWorkPackageFormData }): void {
    this.workPackagesService
      .updateWorkPackage(event.id, {
        name: event.data.name,
        status: event.data.status,
        dueDate: event.data.dueDate,
        vdcDueDate: event.data.vdcDueDate || undefined,
        fabricationStartDate: event.data.fabricationStartDate || undefined,
        description: event.data.description,
        tags: event.data.tags,
        workshopSlug: event.data.workshopSlug,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((updated) => {
        this.toolbarPanel()?.close();
        this.wpEditTarget.set(null);
        this.loadProjectWorkPackages(this.projectId());
        if (updated) {
          this.toastService.success(`Work package "${updated.name}" updated`);
        }
      });
  }

  onEmbeddedWpCreatedFor3D(event: CreatedFor3DEvent): void {
    const payload: CreateWorkPackagePayload = {
      projectId: event.formData.projectId,
      name: event.formData.name,
      status: event.formData.status,
      dueDate: event.formData.dueDate,
      vdcDueDate: event.formData.vdcDueDate || undefined,
      fabricationStartDate: event.formData.fabricationStartDate || undefined,
      description: event.formData.description || undefined,
      tags: event.formData.tags.length > 0 ? event.formData.tags : undefined,
      workshopSlug: event.formData.workshopSlug || undefined,
    };

    this.workPackagesService
      .createWorkPackage(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((created) => {
        this.toolbarPanel()?.close();
        this.router.navigate(['/viewer-3d'], {
          queryParams: { wpContext: 'true' },
        });
      });
  }

  onEmbeddedWpCancelled(): void {
    this.wpEditTarget.set(null);
  }
}
