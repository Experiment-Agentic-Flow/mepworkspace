import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {
  Component,
  computed,
  effect,
  ElementRef,
  HostListener,
  inject,
  Inject,
  input,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import {
  AssemblyCreateRequest,
  AssemblyFacade,
  AssemblyPreview,
  AssemblyStatusType,
  DomainType,
  FabUi3DViewerService,
  getNextAssemblyColor,
  getStatusColor,
  IFabItem,
  ViewerIntegrationService,
  ViewerStateMachineService,
  ViewerState,
} from '@hcworkspace/fabui-design/shared/data-access';
import { ProjectsActions, ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { Project } from '@hcworkspace/shared/platform/projects/model';
import { TRIMBLE_CONNECT_API_URI } from '@hcworkspace/shared/platform/tokens';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { combineLatest } from 'rxjs';
import { FSObject } from 'trimble-connect-sdk';
import { generateMockBOMData } from '../../bom-panel/bom-mock-data';
import { BOMCategory } from '../../bom-panel/bom.models';
import { AppearanceTabComponent } from '../appearance-tab/appearance-tab.component';
import {
  ColorByMode,
  MeasurementsSettings,
  TagsSettings,
  TransparencySettings,
} from '../appearance-tab/appearance.models';
import { AssembliesTabComponent } from '../assemblies-tab/assemblies-tab.component';
import {
  countActiveFilterCategories,
  DEFAULT_FILTER_STATE,
  Discipline,
  DISCIPLINE_CATEGORIES,
  hasActiveFilters,
  ModelFilterState,
} from '../filters-tab/filter.models';
import { FiltersTabComponent } from '../filters-tab/filters-tab.component';
import { ModelPanelProjectSelectorComponent } from '../model-panel-project-selector/model-panel-project-selector.component';
import { ModelsTabComponent } from '../models-tab/models-tab.component';
import { WorkPackagesTabComponent } from '../work-packages-tab/work-packages-tab.component';

@Component({
  selector: 'fabui-model-panel-content',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ModelPanelProjectSelectorComponent,
    ModelsTabComponent,
    AssembliesTabComponent,
    WorkPackagesTabComponent,
    FiltersTabComponent,
    AppearanceTabComponent,
  ],
  templateUrl: './model-panel-content.component.html',
  styleUrls: ['./model-panel-content.component.scss'],
})
export class ModelPanelContentComponent {
  // Current active view (from parent component)
  activeView = input<'models' | 'assemblies' | 'workPackages' | 'filters' | 'bom' | 'appearance'>('models');

  // Filter state input from parent (persisted at parent level)
  filterStateInput = input<ModelFilterState>(DEFAULT_FILTER_STATE);

  // Internal filter state - synced from input
  filterState = signal<ModelFilterState>(DEFAULT_FILTER_STATE);

  // Output to emit filter state changes to parent
  filterStateChanged = output<ModelFilterState>();

  // Active filter count for tab badge (kept for potential future use)
  activeFilterCount = computed(() => {
    return countActiveFilterCategories(this.filterState());
  });

  // Sync filter state from input on initialization
  private filterStateInitialized = false;

  // Assembly UI state inputs from parent (persisted at parent level)
  assemblyShowCreateFormInput = input<boolean>(false);
  assemblyBatchModeEnabledInput = input<boolean>(false);

  // Internal assembly UI state - synced from inputs
  assemblyShowCreateForm = signal<boolean>(false);
  assemblyBatchModeEnabled = signal<boolean>(false);

  // Outputs to emit assembly UI state changes to parent
  assemblyShowCreateFormChanged = output<boolean>();
  assemblyBatchModeEnabledChanged = output<boolean>();

  // Sync assembly UI state from inputs
  private assemblyStateInitialized = false;

  // Color-by mode (shared with AppearanceTab and synced with activeView)
  colorByMode = signal<ColorByMode>('default');

  // Output to emit color-by mode changes to parent (for the color-by overlay button)
  colorByModeOutput = output<ColorByMode>();

  // Model visibility states - received from parent to persist across view switches
  modelVisibility = input<Map<string, boolean>>(new Map());

  // Loading states for each model - received from parent to persist across view switches
  modelLoading = input<Map<string, boolean>>(new Map());

  // Trimble Connect project selection state
  tcProjects = signal<Project[]>([]);
  selectedProject = signal<Project | null>(null);
  showProjectDropdown = signal<boolean>(false);
  loadingProjects = signal<boolean>(false);

  // Trimble Connect files/models from selected project
  tcFiles = signal<FSObject[]>([]);
  loadingTCFiles = signal<boolean>(false);

  // Thumbnail URLs for files (fileId -> thumbnail URL)
  fileThumbnails = signal<Map<string, string>>(new Map());

  // Conversion status for files (fileId -> isConverted)
  // True if TRB conversion is available, false if needs conversion
  fileConversionStatus = signal<Map<string, boolean>>(new Map());

  // Conversion in progress states (fileId -> isConverting)
  fileConversionInProgress = signal<Map<string, boolean>>(new Map());

  // Computed: Check if there are any 3D model files (TRB, IFC, or RVT)
  has3DModelFiles = computed(() => {
    const files = this.tcFiles();
    return files.some((file) => {
      const ext = this.getFileExtension(file.nm || '');
      return ['trb', 'ifc', 'rvt'].includes(ext);
    });
  });

  // Output events
  closeRequested = output<void>();
  modelVisibilityChanged = output<{ modelId: string; visible: boolean; fileName?: string }>();
  modelVisibilityStateChanged = output<Map<string, boolean>>();
  modelLoadingStateChanged = output<Map<string, boolean>>();
  projectSelected = output<Project>();
  activeFilterCountChanged = output<number>();
  openInFocusRequested = output<IFabItem>();

  private store = inject(Store);
  private fabUi3DViewerService = inject(FabUi3DViewerService);
  private assemblyFacade = inject(AssemblyFacade);
  private viewerIntegration = inject(ViewerIntegrationService);
  private viewerStateMachine = inject(ViewerStateMachineService);
  private toastService = inject(MepToastService);

  // Assembly-related state
  allAssemblies = signal<IFabItem[]>([]);
  activeAssembly = signal<IFabItem | null>(null);
  selectedElementCount = signal(0);
  selectedElementIds = signal<string[]>([]);
  currentPreview = signal<AssemblyPreview | null>(null);
  assemblyLoading = signal(false);
  previewLoading = signal(false);

  // Work package-related state
  allWorkPackages = signal<IFabItem[]>([]);
  workPackageLoading = signal(false);
  workPackageError = signal<string | null>(null);

  // Assembly creation form state
  assemblyName = signal('');
  selectedDomain = signal<DomainType>(DomainType.Pipe);
  showCreateForm = signal(false);

  // Domain options
  domainOptions = [
    { value: DomainType.Pipe, label: 'Piping' },
    { value: DomainType.Duct, label: 'Ductwork' },
    { value: DomainType.Electrical, label: 'Electrical' },
  ];

  // Status helpers
  AssemblyStatusType = AssemblyStatusType;
  getStatusColor = getStatusColor;

  // BOM (Bill of Materials) state
  bomParts = signal<any[]>([]);
  bomLoading = signal(false);
  bomError = signal<string | null>(null);

  private actions$ = inject(Actions);

  constructor(
    private elementRef: ElementRef,
    private projectsFacade: ProjectsFacade,
    private httpClient: HttpClient,
    @Inject(TRIMBLE_CONNECT_API_URI) private connectURI: string
  ) {
    // Effect to sync filter state from input on initialization
    effect(() => {
      const inputState = this.filterStateInput();
      if (!this.filterStateInitialized && inputState) {
        this.filterStateInitialized = true;
        this.filterState.set(inputState);
      }
    });

    // Effect to sync assembly UI state from inputs on initialization
    effect(() => {
      const showForm = this.assemblyShowCreateFormInput();
      const batchMode = this.assemblyBatchModeEnabledInput();
      if (!this.assemblyStateInitialized) {
        this.assemblyStateInitialized = true;
        this.assemblyShowCreateForm.set(showForm);
        this.assemblyBatchModeEnabled.set(batchMode);
      }
    });

    // Effect to emit filter count changes to parent
    effect(() => {
      const count = this.activeFilterCount();
      this.activeFilterCountChanged.emit(count);
    });

    // Effect to emit color-by mode changes to parent (for the color-by overlay button)
    effect(() => {
      const mode = this.colorByMode();
      this.colorByModeOutput.emit(mode);
    });

    // Effect to handle side effects when view changes — including state machine transitions
    effect(() => {
      const view = this.activeView();
      const sm = this.viewerStateMachine;
      const current = sm.currentState();

      // Skip state transitions if in focus or creation mode (those are managed explicitly)
      if (!sm.isFocusMode() && !sm.isCreationMode()) {
        if (view === 'assemblies' && current !== ViewerState.AssemblyMode) {
          sm.enterAssemblyMode();
          this.applyCurrentVisualRules();
        } else if (view === 'workPackages' && current !== ViewerState.WorkPackageMode) {
          sm.enterWorkPackageMode();
          this.applyCurrentVisualRules();
        } else if (
          view !== 'assemblies' && view !== 'workPackages' &&
          (current === ViewerState.AssemblyMode || current === ViewerState.WorkPackageMode)
        ) {
          if (current === ViewerState.AssemblyMode) sm.exitAssemblyMode();
          else sm.exitWorkPackageMode();
          this.applyCurrentVisualRules();
        }
      }

      // Load BOM data when switching to filters tab if not already loaded
      if (view === 'filters' && this.bomParts().length === 0 && !this.bomLoading()) {
        setTimeout(() => {
          if (this.activeView() === 'filters' && this.bomParts().length === 0) {
            this.loadBOM();
          }
        }, 0);
      }

      // Auto-generate preview when switching to assemblies tab with selection
      if (view === 'assemblies' && this.selectedElementCount() > 0) {
        this.generatePreview();
      }
    });

    // Subscribe to assembly facade observables
    this.assemblyFacade.allAssemblies$.pipe(takeUntilDestroyed()).subscribe((assemblies) => {
      this.allAssemblies.set(assemblies);
    });

    this.assemblyFacade.activeAssembly$
      .pipe(takeUntilDestroyed())
      .subscribe((assembly) => this.activeAssembly.set(assembly));

    this.assemblyFacade.selectedElementCount$
      .pipe(takeUntilDestroyed())
      .subscribe((count) => this.selectedElementCount.set(count));

    this.assemblyFacade.selectedElementIds$.pipe(takeUntilDestroyed()).subscribe((ids) => {
      this.selectedElementIds.set(ids);
    });

    this.assemblyFacade.currentPreview$.pipe(takeUntilDestroyed()).subscribe((preview) => {
      this.currentPreview.set(preview);
      if (preview?.suggestedName) {
        this.assemblyName.set(preview.suggestedName);
      }
    });

    this.assemblyFacade.loading$.pipe(takeUntilDestroyed()).subscribe((loading) => this.assemblyLoading.set(loading));

    this.assemblyFacade.previewLoading$
      .pipe(takeUntilDestroyed())
      .subscribe((loading) => this.previewLoading.set(loading));

    // Subscribe to work package facade observables
    this.assemblyFacade.allWorkPackages$
      .pipe(takeUntilDestroyed())
      .subscribe((workPackages) => this.allWorkPackages.set(workPackages));

    this.assemblyFacade.workPackageLoading$
      .pipe(takeUntilDestroyed())
      .subscribe((loading) => this.workPackageLoading.set(loading));

    this.assemblyFacade.workPackageError$
      .pipe(takeUntilDestroyed())
      .subscribe((error) => this.workPackageError.set(error));

    // Listen for create success
    this.assemblyFacade.createAssemblySuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.resetCreateForm();
      this.showCreateForm.set(false);
    });

    // Combine projects and selected project streams to properly handle initialization
    // This ensures we use the stored selection when available, and only auto-select
    // the first project when there's truly no selection in the store
    combineLatest([this.projectsFacade.allUserProjects$, this.projectsFacade.selectedProject$])
      .pipe(takeUntilDestroyed())
      .subscribe(([projects, storedProject]) => {
        this.tcProjects.set(projects);
        this.loadingProjects.set(false);

        // If the store has a selected project, use it
        if (storedProject && storedProject.id) {
          // Find the full project object from the projects list
          const fullProject = projects.find((p) => p.id === storedProject.id) || storedProject;

          // Only update if different from current selection
          if (!this.selectedProject() || this.selectedProject()?.id !== fullProject.id) {
            this.selectedProject.set(fullProject);
            // Load files if not already loaded
            if (this.tcFiles().length === 0 && !this.loadingTCFiles()) {
              this.loadProjectFiles(fullProject.id);
            }
          }
        }
        // Auto-select first TC project if available
        else if (!this.selectedProject() && projects.length > 0) {
          this.selectedProject.set(projects[0]);
          this.projectSelected.emit(projects[0]);
          this.loadProjectFiles(projects[0].id);
        }
      });

    // Handle project load failure
    this.actions$
      .pipe(ofType(ProjectsActions.loadProjectsFailure), takeUntilDestroyed())
      .subscribe(() => {
        this.loadingProjects.set(false);
        console.warn('[ModelPanel] Trimble Connect project load failed — check authentication and network.');
      });

    // Load projects on component creation if not already loaded
    setTimeout(() => {
      if (this.tcProjects().length === 0 && !this.loadingProjects()) {
        this.loadingProjects.set(true);
        this.projectsFacade.loadCustomerProjects();
      }
    }, 0);

    // Subscribe to Trimble Connect files/folders from NgRx store
    this.projectsFacade.filesAndFolders$
      .pipe(takeUntilDestroyed())
      .subscribe(async (files) => {
        this.tcFiles.set(files || []);
        this.loadingTCFiles.set(false);

        // Check conversion status for files that need conversion
        if (files && files.length > 0) {
          this.checkConversionStatusForFiles(files);
        }

        // Load thumbnails for model files
        if (files && files.length > 0) {
          const modelFiles = files.filter(f => {
            const ext = this.getFileExtension(f.nm || '');
            return ['trb', 'ifc', 'rvt'].includes(ext) && f.tp?.toLowerCase() === 'file';
          });

          modelFiles.forEach(file => {
            this.loadThumbnail(file.id);
          });
        }
      });

    // Handle file load failure
    this.actions$
      .pipe(ofType(ProjectsActions.getFilesAndFoldersFailure), takeUntilDestroyed())
      .subscribe(() => {
        this.loadingTCFiles.set(false);
        console.warn('[ModelPanel] Trimble Connect file load failed — check project selection and permissions.');
      });
  }

  /**
   * Initialize panel (called when panel opens)
   */
  initialize(): void {
    // Load Trimble Connect projects when panel opens if not already loaded
    if (this.tcProjects().length === 0) {
      this.loadingProjects.set(true);
      this.projectsFacade.loadCustomerProjects();
    }
  }

  /**
   * Load files/models for a specific Trimble Connect project
   */
  loadProjectFiles(projectId: string): void {
    this.loadingTCFiles.set(true);

    // Set the selected project in the NgRx store, then fetch files
    this.store.dispatch(ProjectsActions.selectProject(projectId));

    setTimeout(() => {
      this.projectsFacade.getFilesAndFolders();
    }, 100);
  }


  /**
   * Get model files from TC files (filter for 3D model file types)
   */
  getModelFiles(): FSObject[] {
    const modelExtensions = [
      '.ifc',
      '.trb',
      '.rvt',
      '.nwd',
      '.nwc',
      '.dwg',
      '.dxf',
      '.skp',
      '.3dm',
      '.fbx',
      '.obj',
      '.stl',
      '.stp',
      '.step',
    ];
    return this.tcFiles().filter((file) => {
      const fileType = file.tp?.toLowerCase();
      if (fileType !== 'file') return false;

      const fileName = (file.nm || '').toLowerCase();
      return modelExtensions.some((ext) => fileName.endsWith(ext));
    });
  }

  /**
   * Get file size in human-readable format
   */
  getFileSize(file: FSObject): string {
    const bytes = file.sz || 0;
    if (!bytes) return 'Unknown size';
    const kb = bytes / 1024;
    if (kb < 1024) return `${Math.round(kb)} KB`;
    const mb = kb / 1024;
    if (mb < 1024) return `${mb.toFixed(1)} MB`;
    const gb = mb / 1024;
    return `${gb.toFixed(2)} GB`;
  }

  /**
   * Switch tab (kept for backward compatibility, but view is now controlled by parent)
   * This method now only handles side effects, not view state
   * Side effects are handled by the effect in constructor
   */
  switchTab(tab: 'models' | 'assemblies' | 'workPackages' | 'filters' | 'bom'): void {
    // View is now controlled by parent component via activeView input
    // Side effects are handled by the effect in constructor
    // This method is kept for backward compatibility with existing code
  }

  /**
   * Handle filter changes from filters tab
   */
  onFilterChanged(newState: ModelFilterState): void {
    this.filterState.set(newState);
    this.filterStateChanged.emit(newState); // Emit to parent to persist
    this.applyFiltersToViewer(newState);
  }

  /**
   * Apply filters to 3D viewer
   */
  private async applyFiltersToViewer(filterState: ModelFilterState): Promise<void> {
    const parts = this.bomParts();
    if (parts.length === 0) return;

    const filteredParts = this.filterBomParts(parts, filterState);

    const visibleElementIds = filteredParts
      .map((part: any) => part.id || part.globalId || part.elementId)
      .filter((id: string) => !!id);

    if (hasActiveFilters(filterState)) {
      await this.viewerIntegration.applyFilter(visibleElementIds);
    } else {
      await this.viewerIntegration.showAllElements();
    }
  }

  /**
   * Filter BOM parts based on filter state
   */
  private filterBomParts(parts: any[], filterState: ModelFilterState): any[] {
    return parts.filter((part: any) => {
      // Discipline filter
      if (filterState.disciplines.length > 0) {
        const category = part.category || part.Category || part.type;
        const partDiscipline = this.getDisciplineForCategory(category);
        if (!partDiscipline || !filterState.disciplines.includes(partDiscipline)) {
          return false;
        }
      }

      // Category filter
      if (filterState.categories.length > 0) {
        const category = part.category || part.Category || part.type;
        if (!category || !filterState.categories.includes(category as BOMCategory)) {
          return false;
        }
      }

      // Status filter
      if (filterState.statuses.length > 0) {
        const status = part.status || part.Status;
        if (!status || !filterState.statuses.includes(status)) {
          return false;
        }
      }

      // Work Package filter
      if (filterState.workPackages.length > 0 || filterState.includeUnassignedWorkPackage) {
        const wpId = part.workPackageId || part.workPackageName || part.workPackage;
        const isUnassigned = !wpId;

        if (isUnassigned && !filterState.includeUnassignedWorkPackage) {
          return false;
        }
        if (!isUnassigned && !filterState.workPackages.includes(wpId)) {
          return false;
        }
      }

      // Assembly filter
      if (filterState.assemblies.length > 0 || filterState.includeUnassignedAssembly) {
        const assyId = part.assemblyId || part.assemblyName || part.assembly;
        const isUnassigned = !assyId;

        if (isUnassigned && !filterState.includeUnassignedAssembly) {
          return false;
        }
        if (!isUnassigned && !filterState.assemblies.includes(assyId)) {
          return false;
        }
      }

      // Location filters
      if (filterState.floors.length > 0) {
        const floor = part.floor || part.Floor;
        if (!floor || !filterState.floors.includes(floor)) {
          return false;
        }
      }

      if (filterState.areas.length > 0) {
        const area = part.area || part.Area;
        if (!area || !filterState.areas.includes(area)) {
          return false;
        }
      }

      if (filterState.zones.length > 0) {
        const zone = part.zone || part.Zone;
        if (!zone || !filterState.zones.includes(zone)) {
          return false;
        }
      }

      // System/Service filter
      if (filterState.systems.length > 0) {
        const system =
          part.system ||
          part.System ||
          part.systemType ||
          part.properties?.system ||
          part.properties?.System ||
          part.properties?.systemType;
        if (!system || !filterState.systems.includes(system)) {
          return false;
        }
      }

      // Material filter
      if (filterState.materials.length > 0) {
        const material =
          part.material ||
          part.Material ||
          part.materialType ||
          part.properties?.material ||
          part.properties?.Material ||
          part.properties?.materialType ||
          part.properties?.['Dilo material'];
        if (material) {
          const materialStr = String(material).toLowerCase();
          const matches = filterState.materials.some((matType) => {
            const matTypeStr = matType.toLowerCase().replace(' type ', '').replace(' ', '');
            return materialStr.includes(matTypeStr);
          });
          if (!matches) {
            return false;
          }
        } else {
          return false;
        }
      }

      // Size filter
      if (filterState.sizes.length > 0) {
        const size =
          part.size ||
          part.Size ||
          part.nominalSize ||
          part.nominalDiameter ||
          part.properties?.size ||
          part.properties?.Size ||
          part.properties?.nominalSize ||
          part.properties?.nominalDiameter;
        if (!size || !filterState.sizes.includes(String(size))) {
          return false;
        }
      }

      // Connection Type filter
      if (filterState.connectionTypes.length > 0) {
        const connType =
          part.connectionType ||
          part.ConnectionType ||
          part.connection ||
          part.properties?.connectionType ||
          part.properties?.ConnectionType ||
          part.properties?.connection;
        if (!connType || !filterState.connectionTypes.includes(connType)) {
          return false;
        }
      }

      // Phase filter
      if (filterState.phases.length > 0) {
        const phase =
          part.phase ||
          part.Phase ||
          part.phaseCode ||
          part.properties?.phase ||
          part.properties?.Phase ||
          part.properties?.phaseCode;
        if (!phase || !filterState.phases.includes(String(phase))) {
          return false;
        }
      }

      // Spool filter
      if (filterState.spools.length > 0 || filterState.includeUnassignedSpool) {
        const spool =
          part.spool ||
          part.Spool ||
          part.spoolName ||
          part.spoolNumber ||
          part.properties?.spool ||
          part.properties?.Spool ||
          part.properties?.spoolName ||
          part.properties?.spoolNumber;
        const isUnassigned = !spool;

        if (isUnassigned && !filterState.includeUnassignedSpool) {
          return false;
        }
        if (!isUnassigned && !filterState.spools.includes(String(spool))) {
          return false;
        }
      }

      // Length filter (range filter)
      if (filterState.lengthMin !== null || filterState.lengthMax !== null) {
        const length = part.length || part.Length || part.properties?.length || part.properties?.Length;

        // If part has no length, exclude it when length filter is active
        if (typeof length !== 'number' || isNaN(length)) {
          return false;
        }

        // Check min bound
        if (filterState.lengthMin !== null && length < filterState.lengthMin) {
          return false;
        }

        // Check max bound
        if (filterState.lengthMax !== null && length > filterState.lengthMax) {
          return false;
        }
      }

      return true;
    });
  }

  /**
   * Get discipline for a category
   */
  private getDisciplineForCategory(category: string): Discipline | null {
    for (const [discipline, categories] of Object.entries(DISCIPLINE_CATEGORIES)) {
      if (categories.includes(category as BOMCategory)) {
        return discipline as Discipline;
      }
    }
    return null;
  }

  /**
   * Switch to assemblies tab (called from viewer)
   */
  openAssembliesTab(): void {
    this.switchTab('assemblies');
  }

  /**
   * Switch to assemblies tab with create form (called from viewer)
   */
  openAssembliesCreate(): void {
    this.switchTab('assemblies');
    this.showCreateForm.set(true);
    this.assemblyFacade.startAssemblyCreation();
  }

  /** WP ID to open in edit mode (set by the "Create + Add 3D" flow). */
  editWorkPackageId = signal<string | undefined>(undefined);

  openWorkPackagesTab(): void {
    this.switchTab('workPackages');
  }

  openWorkPackageEdit(wpId: string): void {
    this.editWorkPackageId.set(wpId);
    this.switchTab('workPackages');
  }

  /**
   * Handle model visibility toggle from child component
   */
  onModelVisibilityToggled(event: { modelId: string; fileName?: string }): void {
    this.toggleModelVisibility(event.modelId);
  }

  /**
   * Handle upload request from child component
   */
  onUploadRequested(): void {
    // TODO: Implement upload functionality
  }

  /**
   * Handle more options request from child component
   */
  onModelMoreOptions(_file: FSObject): void {
    // TODO: Implement more options menu
  }

  /**
   * Toggle model visibility and emit event to parent viewer
   */
  toggleModelVisibility(modelId: string): void {
    const file = this.tcFiles().find((f) => f.id === modelId);
    const isCurrentlyVisible = this.isModelVisible(modelId);
    const newVisibilityState = !isCurrentlyVisible;

    // Emit loading state change to parent (state is now managed at parent level)
    const newLoadingMap = new Map(this.modelLoading());
    newLoadingMap.set(modelId, true);
    this.modelLoadingStateChanged.emit(newLoadingMap);

    this.modelVisibilityChanged.emit({
      modelId,
      visible: newVisibilityState,
      fileName: file?.nm,
    });
  }

  /**
   * Check if a model is visible (loaded in viewer)
   */
  isModelVisible(modelId: string): boolean {
    const isTCModel = this.tcFiles().some((f) => f.id === modelId);
    const defaultVisibility = !isTCModel;
    return this.modelVisibility().get(modelId) ?? defaultVisibility;
  }

  /**
   * Get file extension from file name
   */
  getFileExtension(fileName: string): string {
    return fileName.split('.').pop()?.toLowerCase() || '';
  }

  /**
   * Check if a file needs conversion
   */
  needsConversion(file: FSObject): boolean {
    const fileName = file.nm || '';
    const ext = this.getFileExtension(fileName);
    return ['ifc', 'rvt', 'skp', 'tekla'].includes(ext);
  }

  /**
   * Check if a file is a valid 3D model file
   */
  isValid3DModelFile(file: FSObject): boolean {
    const fileName = file.nm || '';
    const ext = this.getFileExtension(fileName);
    return ['trb', 'ifc', 'rvt', 'skp'].includes(ext);
  }

  /**
   * Load thumbnail for a file from Trimble Connect
   */
  async loadThumbnail(fileId: string): Promise<void> {
    try {
      const response = await this.httpClient
        .get<{
          id: string;
          versionId: string;
          thumbnailUrl: string[];
        }>(`${this.connectURI}/files/${fileId}?tokenThumburl=true`)
        .toPromise();

      if (response && response.thumbnailUrl && response.thumbnailUrl.length > 0) {
        const thumbnailUrl = response.thumbnailUrl[0];
        const newThumbnails = new Map(this.fileThumbnails());
        newThumbnails.set(fileId, thumbnailUrl);
        this.fileThumbnails.set(newThumbnails);
      }
    } catch {
      // Thumbnail not available
    }
  }

  /**
   * Get thumbnail URL for a file
   */
  getThumbnailUrl(fileId: string): string | null {
    return this.fileThumbnails().get(fileId) || null;
  }

  /**
   * Check if a model is currently loading/unloading
   */
  isModelLoading(modelId: string): boolean {
    const map = this.modelLoading();
    return map.get(modelId) ?? false;
  }

  /**
   * Set loading state for a model - emits change to parent
   * Note: State is now managed at parent level for persistence across view switches
   */
  setModelLoading(modelId: string, isLoading: boolean): void {
    const currentMap = this.modelLoading();
    const newMap = new Map(currentMap);
    newMap.set(modelId, isLoading);
    this.modelLoadingStateChanged.emit(newMap);
  }

  /**
   * Handle project selection from child component
   */
  onProjectSelected(project: Project): void {
    this.filterState.set({ ...DEFAULT_FILTER_STATE });
    this.selectedProject.set(project);
    this.showProjectDropdown.set(false);
    this.projectSelected.emit(project);
    this.loadProjectFiles(project.id);
  }

  /**
   * Close dropdown when clicking outside
   */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const clickedInside = this.elementRef.nativeElement.contains(target);

    if (!clickedInside && this.showProjectDropdown()) {
      this.showProjectDropdown.set(false);
    }
  }

  /**
   * Check conversion status for files that need conversion
   */
  async checkConversionStatusForFiles(files: FSObject[]): Promise<void> {
    const filesToCheck = files.filter((file) => this.needsConversion(file));

    if (filesToCheck.length === 0) {
      return;
    }

    const statusChecks = filesToCheck.map(async (file) => {
      try {
        const isConverted = await this.fabUi3DViewerService.isFileConvertedToTRB(file.id);
        const newStatus = new Map(this.fileConversionStatus());
        newStatus.set(file.id, isConverted);
        this.fileConversionStatus.set(newStatus);
      } catch {
        // Conversion status unknown
      }
    });

    await Promise.all(statusChecks);
  }

  /**
   * Check if a file is already converted to TRB
   */
  isFileConverted(fileId: string): boolean {
    return this.fileConversionStatus().get(fileId) ?? false;
  }

  /**
   * Check if a file conversion is in progress
   */
  isFileConversionInProgress(fileId: string): boolean {
    return this.fileConversionInProgress().get(fileId) ?? false;
  }

  /**
   * Trigger conversion for a file
   */
  async triggerFileConversion(file: FSObject): Promise<void> {
    const project = this.selectedProject();
    if (!project) {
      this.toastService.warning('No project selected. Please select a project first.');
      return;
    }

    const fileType = this.getFileExtension(file.nm || '').toUpperCase();
    const proceed = confirm(
      `Convert ${file.nm || 'this file'} to viewable format?\n\n` +
        `This ${fileType} file needs to be converted before viewing in 3D.\n` +
        `The conversion process may take a few minutes.\n\n` +
        `Would you like to start the conversion now?`
    );

    if (!proceed) {
      return;
    }

    const newInProgress = new Map(this.fileConversionInProgress());
    newInProgress.set(file.id, true);
    this.fileConversionInProgress.set(newInProgress);

    try {
      await this.fabUi3DViewerService.convertFileToTRB(project as any, file as any);

      const newStatus = new Map(this.fileConversionStatus());
      newStatus.set(file.id, true);
      this.fileConversionStatus.set(newStatus);

      this.toastService.success(`${file.nm || 'File'} is now ready to view in 3D.`);
    } catch (error: any) {
      this.toastService.error(
        `Conversion failed. ${error.message || 'Unknown error'}. Please try opening this file in Trimble Connect Web first.`
      );
    } finally {
      const newInProgress = new Map(this.fileConversionInProgress());
      newInProgress.delete(file.id);
      this.fileConversionInProgress.set(newInProgress);
    }
  }

  // ============================================
  // ASSEMBLY METHODS
  // ============================================

  /**
   * Generate preview for selected elements
   */
  generatePreview(): void {
    const elementIds = this.selectedElementIds();
    if (elementIds.length > 0) {
      this.assemblyFacade.generateAssemblyPreview(elementIds, 'current-model', this.selectedDomain());
    }
  }

  /**
   * Create assembly from selected elements
   */
  createAssembly(): void {
    const elementIds = this.selectedElementIds();
    if (elementIds.length === 0 || !this.assemblyName()) {
      return;
    }

    const usedColors = this.allAssemblies()
      .map((s) => s.assemblyColor)
      .filter((c): c is string => !!c);

    const request: AssemblyCreateRequest = {
      name: this.assemblyName(),
      elementIds,
      modelId: 'current-model',
      domain: this.selectedDomain(),
      color: getNextAssemblyColor(usedColors),
    };

    this.assemblyFacade.createAssembly(request);
  }

  /**
   * Cancel assembly creation
   */
  cancelCreate(): void {
    this.assemblyFacade.cancelAssemblyCreation();
    this.resetCreateForm();
    this.showCreateForm.set(false);
  }

  /**
   * Cancel any active creation mode (assembly or work package).
   * Called by the model-panel when the panel is closed so that
   * in-progress creation doesn't leak into the viewer state.
   */
  cancelActiveCreation(): void {
    // Only run viewer cleanup if creation mode is still active in the state machine.
    // The breadcrumb close may have already exited the state, but the form UI still needs resetting.
    if (this.viewerIntegration.isCreationModeActive()) {
      this.assemblyFacade.cancelAssemblyCreation();
      this.viewerStateMachine.setAssignedElementIds(new Set());
      this.viewerStateMachine.applyVisualRules(
        this.viewerIntegration,
        this.allAssemblies(),
        this.allWorkPackages()
      );
    }

    this.assemblyFacade.cancelAssemblyCreation();
    this.viewerIntegration.exitAssemblyCreationMode(this.colorByMode(), this.allAssemblies(), this.allWorkPackages());
    this.resetCreateForm();
    this.showCreateForm.set(false);
    this.assemblyShowCreateForm.set(false);
    this.assemblyShowCreateFormChanged.emit(false);
  }

  /**
   * Apply the state machine's visual rules using current assembly/WP data.
   * Used after state transitions triggered by tab switches or panel close.
   */
  private applyCurrentVisualRules(): void {
    this.viewerStateMachine.applyVisualRules(
      this.viewerIntegration,
      this.allAssemblies(),
      this.allWorkPackages()
    );
  }

  /**
   * Reset the viewer state machine to Default and reapply visual rules.
   * Called when the model panel is closed.
   */
  resetViewerState(): void {
    const current = this.viewerStateMachine.currentState();
    if (current === ViewerState.Default) return;

    // Exit creation modes first (they need special cleanup via viewerIntegration)
    if (this.viewerStateMachine.isCreationMode()) {
      this.cancelActiveCreation();
    }

    // Step back from any non-Default state
    const sm = this.viewerStateMachine;
    let safety = 7;
    while (sm.currentState() !== ViewerState.Default && safety-- > 0) {
      const s = sm.currentState();
      switch (s) {
        case ViewerState.AssemblyCreation: sm.exitAssemblyCreation(); break;
        case ViewerState.WorkPackageCreation: sm.exitWorkPackageCreation(); break;
        case ViewerState.WorkPackageFocus: sm.exitWorkPackageFocus(); break;
        case ViewerState.AssemblyFocus: sm.exitAssemblyFocus(); break;
        case ViewerState.WorkPackageMode: sm.exitWorkPackageMode(); break;
        case ViewerState.AssemblyMode: sm.exitAssemblyMode(); break;
        default: safety = 0; break;
      }
    }
    this.applyCurrentVisualRules();
  }

  /**
   * Handle assembly show create form state change (for persistence)
   */
  onAssemblyShowCreateFormChanged(show: boolean): void {
    this.assemblyShowCreateForm.set(show);
    this.assemblyShowCreateFormChanged.emit(show);
  }

  /**
   * Handle assembly batch mode state change (for persistence)
   */
  onAssemblyBatchModeEnabledChanged(enabled: boolean): void {
    this.assemblyBatchModeEnabled.set(enabled);
    this.assemblyBatchModeEnabledChanged.emit(enabled);
  }

  /**
   * Reset create form
   */
  private resetCreateForm(): void {
    this.assemblyName.set('');
  }

  /**
   * Handle assembly name change
   */
  onAssemblyNameChange(value: string | CustomEvent): void {
    const name = typeof value === 'string' ? value : value.detail;
    this.assemblyName.set(name);
    this.assemblyFacade.setAssemblyName(name);
  }

  /**
   * Handle create request from assemblies tab
   */
  onAssembliesCreateRequested(): void {
    if (this.showCreateForm()) {
      this.createAssembly();
    } else {
      this.openAssembliesCreate();
    }
  }

  /**
   * Handle domain selection
   */
  onDomainSelect(domain: DomainType): void {
    this.selectedDomain.set(domain);
    if (this.selectedElementIds().length > 0) {
      this.generatePreview();
    }
  }

  /**
   * Click on assembly item — sets active and highlights in viewer
   */
  onAssemblyClick(assembly: IFabItem): void {
    this.assemblyFacade.setActiveAssembly(assembly.id);
  }

  /**
   * Handle assembly edit request from assemblies-tab.
   * The actual edit logic (enter creation mode, select elements, show form)
   * is handled inside the assemblies-tab component itself.
   */
  onAssemblyEdit(_assembly: IFabItem): void {
    // The assemblies-tab handles everything internally:
    // entering creation mode, selecting elements in the viewer,
    // and showing the creation form. No action needed here.
  }

  /**
   * Show all assemblies
   */
  onShowAllAssemblies(): void {
    this.assemblyFacade.showAllAssemblies();
    this.assemblyFacade.clearHighlight();
  }

  /**
   * Handle assembly create request
   */
  onAssemblyCreateRequest(_request: AssemblyCreateRequest): void {
    // TODO: Implement assembly create request handling
  }

  /**
   * Handle assembly delete request
   */
  onAssemblyDelete(_assembly: IFabItem): void {
    // TODO: Implement assembly delete handling
  }

  /**
   * Get assembly status label
   */
  getAssemblyStatusLabel(assembly: IFabItem): string {
    return assembly.fabDataAssembly?.assemblyStatus || AssemblyStatusType.None;
  }

  /**
   * Get assembly status badge color
   */
  getAssemblyStatusBadgeColor(
    assembly: IFabItem
  ): 'success' | 'warning' | 'danger' | 'primary' | 'secondary' | 'tertiary' {
    const status = assembly.fabDataAssembly?.assemblyStatus || AssemblyStatusType.None;
    switch (status) {
      case AssemblyStatusType.ReadyForFabrication:
        return 'warning';
      case AssemblyStatusType.InFabrication:
        return 'primary';
      case AssemblyStatusType.Fabricated:
        return 'success';
      case AssemblyStatusType.Shipped:
        return 'secondary';
      case AssemblyStatusType.Installed:
        return 'success';
      default:
        return 'tertiary';
    }
  }

  /**
   * Handle color-by mode change from the Appearance tab or tab-sync effect
   */
  onColorByModeChanged(mode: ColorByMode): void {
    this.colorByMode.set(mode);
  }

  /**
   * Handle tags settings change from Appearance tab.
   * Placeholder — will be wired to viewer overlay API later.
   */
  onTagsChanged(settings: TagsSettings): void {
    console.log('[ModelPanelContent] Tags settings changed:', settings);
  }

  /**
   * Handle measurements settings change from Appearance tab.
   * Placeholder — will be wired to viewer measurements API later.
   */
  onMeasurementsChanged(settings: MeasurementsSettings): void {
    console.log('[ModelPanelContent] Measurements settings changed:', settings);
  }

  /**
   * Handle transparency settings change from Appearance tab.
   * Placeholder — will be wired to viewer ghosting API later.
   */
  onTransparencyChanged(settings: TransparencySettings): void {
    console.log('[ModelPanelContent] Transparency settings changed:', settings);
  }

  /**
   * Handle work package create request
   */
  onWorkPackageCreateRequested(): void {
    // TODO: Implement work package creation
  }

  /**
   * Handle work package click
   */
  onWorkPackageClick(_wp: IFabItem): void {
    // TODO: Implement work package click handling
  }

  /**
   * Format dimension (mm to feet/inches)
   */
  formatDimension(mm: number): string {
    const inches = mm / 25.4;
    const feet = Math.floor(inches / 12);
    const remainingInches = Math.round(inches % 12);

    if (feet > 0) {
      return `${feet}' ${remainingInches}"`;
    }
    return `${remainingInches}"`;
  }

  // ============================================
  // BOM (Bill of Materials) METHODS
  // ============================================

  /**
   * Load BOM parts from all visible/loaded models
   */
  async loadBOM(): Promise<void> {
    this.bomLoading.set(true);
    this.bomError.set(null);

    try {
      // Note: In iframe mode, viewerIntegration has no direct viewer instance
      // because the web3d-viewer lives inside the iframe. The viewer check is
      // skipped for now since we use mock BOM data. When real BOM extraction
      // is implemented, it should query the iframe via postMessage instead.

      // Use mock BOM data (simplified implementation)
      const { items } = generateMockBOMData(500);
      const mockParts = items.map((item) => ({
        id: item.id,
        externalId: item.globalId,
        modelId: 'mock-model',
        modelName: 'Mock Model',
        partNumber: item.partNumber,
        name: item.name,
        familyName: item.familyName,
        dimensions: item.size || item.length?.toString() || '-',
        size: item.size || '-',
        length: item.length,
        material: item.materialSpecification || item.properties?.material || '-',
        properties: item.properties,
        category: item.category,
        status: item.status,
        workPackageId: item.workPackageId,
        workPackageName: item.workPackageName,
        spoolId: item.spoolId,
        spoolName: item.spoolName,
        assemblyId: item.assemblyId,
        assemblyName: item.assemblyName,
        floor: item.floor,
        area: item.area,
        zone: item.zone,
      }));

      this.bomParts.set(mockParts);
    } catch (error: any) {
      this.bomError.set(error.message || 'Failed to load BOM');
    } finally {
      this.bomLoading.set(false);
    }
  }

  /**
   * Get unique part types for filtering
   */
  getUniquePartTypes(): string[] {
    const types = new Set(
      this.bomParts()
        .map((p) => p.type)
        .filter(Boolean)
    );
    return Array.from(types).sort();
  }

  /**
   * Get parts grouped by model
   */
  getPartsByModel(): Map<string, any[]> {
    const grouped = new Map<string, any[]>();
    for (const part of this.bomParts()) {
      const modelName = part.modelName || 'Unknown Model';
      if (!grouped.has(modelName)) {
        grouped.set(modelName, []);
      }
      grouped.get(modelName)!.push(part);
    }
    return grouped;
  }
}
