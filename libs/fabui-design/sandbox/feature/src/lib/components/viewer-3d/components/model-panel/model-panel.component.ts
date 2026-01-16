import { Component, signal, output, input, HostListener, ElementRef, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ModusWcButtonComponent, ModusWcTextInputComponent, ModusWcBadgeComponent, ModusWcProgressComponent, ModusWcTabsComponent } from '@hcworkspace/fabui-design/ui-components';
import { SidePanelHeaderComponent, SidePanelHeaderAction } from '@hcworkspace/fabui-design/shared/feature';
import { ModelPanelProjectSelectorComponent } from './model-panel-project-selector/model-panel-project-selector.component';
import { ModelsTabComponent } from './models-tab/models-tab.component';
import { AssembliesTabComponent } from './assemblies-tab/assemblies-tab.component';
import { WorkPackagesTabComponent } from './work-packages-tab/work-packages-tab.component';
import { FiltersTabComponent } from './filters-tab/filters-tab.component';
import { ModelFilterState, DEFAULT_FILTER_STATE, countActiveFilterCategories, Discipline, DISCIPLINE_CATEGORIES, hasActiveFilters } from './filters-tab/filter.models';
import { BOMCategory } from '../bom-panel/bom.models';
import { generateMockBOMData } from '../bom-panel/bom-mock-data';
import { ProjectsFacade, ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { FSObject } from 'trimble-connect-sdk';
import { Store } from '@ngrx/store';
import { HttpClient } from '@angular/common/http';
import { Inject } from '@angular/core';
import { TRIMBLE_CONNECT_API_URI } from '@hcworkspace/shared/platform/tokens';
import { firstValueFrom } from 'rxjs';
import { 
  FabUi3DViewerService,
  AssemblyFacade,
  IFabItem,
  AssemblyPreview,
  AssemblyStatusType,
  AssemblyCreateRequest,
  DomainType,
  getNextAssemblyColor,
  getStatusColor,
  ViewerIntegrationService
} from '@hcworkspace/fabui-design/shared/data-access';

@Component({
  selector: 'fabui-model-panel',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ModusWcButtonComponent,
    ModusWcProgressComponent,
    ModusWcTextInputComponent,
    ModusWcBadgeComponent,
    ModusWcTabsComponent,
    SidePanelHeaderComponent,
    ModelPanelProjectSelectorComponent,
    ModelsTabComponent,
    AssembliesTabComponent,
    WorkPackagesTabComponent,
    FiltersTabComponent
  ],
  templateUrl: './model-panel.component.html',
  styleUrls: ['./model-panel.component.scss'],
})
export class ModelPanelComponent {
  // Signal to control panel visibility
  isOpen = signal<boolean>(false);
  
  // Current active tab
  activeTab = signal<'models' | 'assemblies' | 'workPackages' | 'filters'>('models');
  
  // Filter state
  filterState = signal<ModelFilterState>(DEFAULT_FILTER_STATE);
  
  // Active filter count for tab badge
  activeFilterCount = computed(() => {
    return countActiveFilterCategories(this.filterState());
  });
  
  // Tab definitions for Modus tabs component
  tabs = computed(() => {
    const filterCount = this.activeFilterCount();
    const filterLabel = filterCount > 0 ? `Filters (${filterCount})` : 'Filters';
    
    return [
      { id: 'models', label: 'Models', icon: 'view_in_ar' },
      { id: 'assemblies', label: 'Assemblies', icon: 'inventory_2' },
      { id: 'workPackages', label: 'Work Pkg.', icon: 'work' },
      { id: 'filters', label: filterLabel, icon: 'filter_list' }
    ];
  });
  
  // Active tab index for Modus tabs (0-based)
  activeTabIndex = computed(() => {
    const tabId = this.activeTab();
    const index = this.tabs().findIndex(tab => tab.id === tabId);
    return index >= 0 ? index : 0;
  });
  
  // Model visibility states (modelId -> visible)
  modelVisibility = signal<Map<string, boolean>>(new Map());
  
  // Loading states for each model (modelId -> isLoading)
  modelLoading = signal<Map<string, boolean>>(new Map());
  
  // Panel width for resizing
  panelWidth = signal<number>(374); // Default width in pixels
  
  // Resize state
  private isResizing = false;
  private startX = 0;
  private startWidth = 0;
  
  // Trimble Connect project selection state  
  tcProjects = signal<ProjectResponse[]>([]);
  selectedProject = signal<ProjectResponse | null>(null);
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
    return files.some(file => {
      const ext = this.getFileExtension(file.nm || '');
      return ['trb', 'ifc', 'rvt'].includes(ext);
    });
  });
  
  // Output event when panel is closed
  closed = output<void>();
  
  // Output event when model visibility changes
  modelVisibilityChanged = output<{ modelId: string; visible: boolean; fileName?: string }>();
  
  // Output event when TC project is selected
  projectSelected = output<ProjectResponse>();

  private store = inject(Store);
  private fabUi3DViewerService = inject(FabUi3DViewerService);
  private assemblyFacade = inject(AssemblyFacade);
  private viewerIntegration = inject(ViewerIntegrationService);
  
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
  
  constructor(
    private elementRef: ElementRef,
    private projectsFacade: ProjectsFacade,
    private httpClient: HttpClient,
    @Inject(TRIMBLE_CONNECT_API_URI) private connectURI: string
  ) {
    // Subscribe to assembly facade observables
    this.assemblyFacade.allAssemblies$
      .pipe(takeUntilDestroyed())
      .subscribe((assemblies) => {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'model-panel.component.ts:allAssemblies$',message:'Received assemblies from facade',data:{count:assemblies.length,names:assemblies.slice(0,5).map(a=>a.name)},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H5-state'})}).catch(()=>{});
        // #endregion
        this.allAssemblies.set(assemblies);
      });

    this.assemblyFacade.activeAssembly$
      .pipe(takeUntilDestroyed())
      .subscribe((assembly) => this.activeAssembly.set(assembly));

    this.assemblyFacade.selectedElementCount$
      .pipe(takeUntilDestroyed())
      .subscribe((count) => this.selectedElementCount.set(count));

    this.assemblyFacade.selectedElementIds$
      .pipe(takeUntilDestroyed())
      .subscribe((ids) => {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'model-panel.component.ts:selectedElementIds$',message:'Received selectedElementIds from facade',data:{idsCount:ids.length,ids:ids.slice(0,5)},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H3-model-panel-subscription'})}).catch(()=>{});
        // #endregion
        this.selectedElementIds.set(ids);
      });

    this.assemblyFacade.currentPreview$
      .pipe(takeUntilDestroyed())
      .subscribe((preview) => {
        this.currentPreview.set(preview);
        if (preview?.suggestedName) {
          this.assemblyName.set(preview.suggestedName);
        }
      });

    this.assemblyFacade.loading$
      .pipe(takeUntilDestroyed())
      .subscribe((loading) => this.assemblyLoading.set(loading));

    this.assemblyFacade.previewLoading$
      .pipe(takeUntilDestroyed())
      .subscribe((loading) => this.previewLoading.set(loading));

    // Listen for create success
    this.assemblyFacade.createAssemblySuccess$
      .pipe(takeUntilDestroyed())
      .subscribe((result) => {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'model-panel.component.ts:createAssemblySuccess$',message:'Create success received',data:{assemblyId:result.result?.assemblyId,assemblyName:result.result?.assembly?.name},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H5-state'})}).catch(()=>{});
        // #endregion
        this.resetCreateForm();
        this.showCreateForm.set(false);
      });
    console.log('🔧 ModelPanelComponent: constructor - subscribing to TC projects');
    
    // Subscribe to Trimble Connect projects from NgRx store
    this.projectsFacade.allUserProjects$
      .pipe(takeUntilDestroyed())
      .subscribe((projects) => {
        console.log('📦 TC Projects received:', projects.length, projects);
        this.tcProjects.set(projects);
        this.loadingProjects.set(false);
        
        // Auto-select first project if none selected and projects available
        if (!this.selectedProject() && projects.length > 0) {
          this.selectedProject.set(projects[0]);
          this.projectSelected.emit(projects[0]);
          console.log('✅ Auto-selected first TC project:', projects[0].name);
          
          // Load files for the auto-selected project
          this.loadProjectFiles(projects[0].id);
        }
      });
    
    // Subscribe to Trimble Connect files/folders from NgRx store
    this.projectsFacade.filesAndFolders$
      .pipe(takeUntilDestroyed())
      .subscribe(async (files) => {
        console.log('📁 TC Files received:', files?.length || 0, files);
        
        // Debug: Show file types
        if (files && files.length > 0) {
          const fileTypes = files.map(f => ({ name: f.nm, type: f.tp, isFile: f.tp?.toLowerCase() === 'file' }));
          console.log('📋 File types breakdown:', fileTypes);
          
          const actualFiles = files.filter(f => f.tp?.toLowerCase() === 'file');
          console.log('📄 Actual files (not folders):', actualFiles.length, actualFiles);
        }
        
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
  }

  /**
   * Toggle panel open/close
   */
  /**
   * Toggle the panel open/close
   */
  toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  /**
   * Open the panel
   */
  open(): void {
    this.isOpen.set(true);
    
    // Load Trimble Connect projects when panel opens if not already loaded
    if (this.tcProjects().length === 0) {
      console.log('🚀 Loading TC projects...');
      this.loadingProjects.set(true);
      this.projectsFacade.loadCustomerProjects();
    } else {
      console.log('✅ TC projects already loaded:', this.tcProjects().length);
    }
  }

  // Header actions for side panel header component
  headerActions = computed<SidePanelHeaderAction[]>(() => {
    return [
      {
        icon: 'close',
        title: 'Close panel',
        action: () => this.close()
      }
    ];
  });
  
  /**
   * Close the panel
   */
  close(): void {
    this.isOpen.set(false);
    this.closed.emit();
  }

  /**
   * Load files/models for a specific Trimble Connect project
   */
  loadProjectFiles(projectId: string): void {
    console.log('📂 Loading files for TC project:', projectId);
    this.loadingTCFiles.set(true);
    
    // First, set the selected project in the NgRx store
    console.log('📝 Dispatching selectProject action with ID:', projectId);
    this.store.dispatch(ProjectsActions.selectProject(projectId));
    
    // Wait a bit for the store to update, then fetch the files
    // (effect will use selectedProject$ from store)
    setTimeout(() => {
      console.log('🔄 Calling getFilesAndFolders after delay...');
      this.projectsFacade.getFilesAndFolders();
    }, 100);
  }

  /**
   * Get model files from TC files (filter for 3D model file types)
   * Note: FSObject uses 'tp' property for type, and can be 'file', 'folder', 'FILE', or 'FOLDER'
   * Files can be nested in folders, but the API returns a flat list
   */
  getModelFiles(): FSObject[] {
    const modelExtensions = ['.ifc', '.trb', '.rvt', '.nwd', '.nwc', '.dwg', '.dxf', '.skp', '.3dm', '.fbx', '.obj', '.stl', '.stp', '.step'];
    return this.tcFiles().filter(file => {
      // Check if it's a file (not a folder) - handle both lowercase and uppercase
      const fileType = file.tp?.toLowerCase();
      if (fileType !== 'file') return false;
      
      // Check if the file name has a model extension
      const fileName = (file.nm || '').toLowerCase();
      return modelExtensions.some(ext => fileName.endsWith(ext));
    });
  }

  /**
   * Get file size in human-readable format
   * FSObject uses 'sz' property for size in bytes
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
   * Switch to a specific tab
   */
  // Handle tab change from Modus tabs component
  onTabChange(event: CustomEvent<{ previousTab: number; newTab: number }>): void {
    const newIndex = event.detail.newTab;
    const tab = this.tabs()[newIndex];
    if (tab) {
      this.switchTab(tab.id as 'models' | 'assemblies' | 'workPackages' | 'filters');
    }
  }
  
  switchTab(tab: 'models' | 'assemblies' | 'workPackages' | 'filters'): void {
    this.activeTab.set(tab);
    // Load BOM data when switching to filters tab if not already loaded
    // Use setTimeout to avoid infinite loops
    if (tab === 'filters' && this.bomParts().length === 0 && !this.bomLoading()) {
      setTimeout(() => {
        if (this.activeTab() === 'filters' && this.bomParts().length === 0) {
          this.loadBOM();
        }
      }, 0);
    }
    if (tab === 'assemblies' && this.selectedElementCount() > 0) {
      // Auto-generate preview when switching to assemblies tab with selection
      this.generatePreview();
    }
  }
  
  /**
   * Handle filter changes from filters tab
   */
  onFilterChanged(newState: ModelFilterState): void {
    this.filterState.set(newState);
    this.applyFiltersToViewer(newState);
  }
  
  /**
   * Apply filters to 3D viewer
   */
  private async applyFiltersToViewer(filterState: ModelFilterState): Promise<void> {
    const parts = this.bomParts();
    if (parts.length === 0) return;
    
    // Filter BOM parts based on filter state
    const filteredParts = this.filterBomParts(parts, filterState);
    
    // Extract element IDs from filtered parts
    const visibleElementIds = filteredParts
      .map((part: any) => part.id || part.globalId || part.elementId)
      .filter((id: string) => !!id);
    
    // Apply filter to viewer
    if (hasActiveFilters(filterState)) {
      await this.viewerIntegration.applyFilter(visibleElementIds);
    } else {
      // No filters active, show all
      await this.viewerIntegration.showAllElements();
    }
  }
  
  /**
   * Filter BOM parts based on filter state
   */
  private filterBomParts(parts: any[], filterState: ModelFilterState): any[] {
    return parts.filter((part: any) => {
      // Discipline filter (coupled with category)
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
   * Open panel and switch to assemblies tab (called from viewer)
   */
  openAssembliesTab(): void {
    this.open();
    this.switchTab('assemblies');
  }
  
  /**
   * Open panel and switch to assemblies tab with create form (called from viewer)
   */
  openAssembliesCreate(): void {
    this.open();
    this.switchTab('assemblies');
    this.showCreateForm.set(true);
    this.assemblyFacade.startAssemblyCreation();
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
    console.log('Upload requested');
  }
  
  /**
   * Handle more options request from child component
   */
  onModelMoreOptions(file: FSObject): void {
    // TODO: Implement more options menu
    console.log('More options requested for:', file.nm);
  }
  
  /**
   * Toggle model visibility and emit event to parent viewer
   */
  toggleModelVisibility(modelId: string): void {
    const file = this.tcFiles().find(f => f.id === modelId);
    const isCurrentlyVisible = this.isModelVisible(modelId);
    const newVisibilityState = !isCurrentlyVisible;
    
    console.log(`🔄 Toggling model "${modelId}" from ${isCurrentlyVisible} to ${newVisibilityState}`);
    if (file && this.needsConversion(file)) {
      console.log(`   File needs TRB conversion: ${file.nm} (will request format=trb)`);
    }
    
    // Set loading state immediately for instant UI feedback
    const newLoadingMap = new Map(this.modelLoading());
    newLoadingMap.set(modelId, true);
    this.modelLoading.set(newLoadingMap);
    console.log(`✅ Loading state set in toggleModelVisibility, map size: ${newLoadingMap.size}`);
    
    // Emit event to parent component to handle loading/unloading
    // Include file name so parent can determine the correct format
    this.modelVisibilityChanged.emit({ 
      modelId, 
      visible: newVisibilityState,
      fileName: file?.nm 
    });
  }
  

  /**
   * Check if a model is visible (loaded in viewer)
   * TC models default to hidden (false), local models default to visible (true)
   */
  isModelVisible(modelId: string): boolean {
    // Check if this is a TC model (FSObject ID) or local model (file path)
    const isTCModel = this.tcFiles().some(f => f.id === modelId);
    
    // TC models default to hidden, local models default to visible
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
   * Check if a file needs conversion (IFC, RVT, SKP, Tekla)
   * These files need to be converted by Trimble Connect before viewing
   */
  needsConversion(file: FSObject): boolean {
    const fileName = file.nm || '';
    const ext = this.getFileExtension(fileName);
    return ['ifc', 'rvt', 'skp', 'tekla'].includes(ext);
  }
  
  /**
   * Check if a file is a valid 3D model file (TRB, IFC, RVT, SKP)
   * Files that are not these types should be disabled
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
      // Get file details with thumbnail URL
      const response = await this.httpClient.get<{ id: string; versionId: string; thumbnailUrl: string[] }>(
        `${this.connectURI}/files/${fileId}?tokenThumburl=true`
      ).toPromise();
      
      if (response && response.thumbnailUrl && response.thumbnailUrl.length > 0) {
        const thumbnailUrl = response.thumbnailUrl[0];
        
        // Update the thumbnails map
        const newThumbnails = new Map(this.fileThumbnails());
        newThumbnails.set(fileId, thumbnailUrl);
        this.fileThumbnails.set(newThumbnails);
      }
    } catch (error) {
      console.warn(`⚠️ Failed to load thumbnail for file ${fileId}:`, error);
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
    const isLoading = map.get(modelId) ?? false;
    return isLoading;
  }

  /**
   * Set loading state for a model (called by parent component)
   */
  setModelLoading(modelId: string, isLoading: boolean): void {
    console.log(`📝 setModelLoading called: modelId=${modelId}, isLoading=${isLoading}`);
    const currentMap = this.modelLoading();
    const newMap = new Map(currentMap);
    newMap.set(modelId, isLoading);
    console.log(`📝 Updated modelLoading map:`, Array.from(newMap.entries()));
    this.modelLoading.set(newMap); // Use .set() to ensure signal detects the change
  }

  /**
   * Start resizing the panel
   */
  onResizeStart(event: MouseEvent): void {
    event.preventDefault();
    this.isResizing = true;
    this.startX = event.clientX;
    this.startWidth = this.panelWidth();
    
    // Add global listeners
    document.addEventListener('mousemove', this.onResizeMove);
    document.addEventListener('mouseup', this.onResizeEnd);
  }

  /**
   * Handle resize move
   */
  private onResizeMove = (event: MouseEvent): void => {
    if (!this.isResizing) return;
    
    const deltaX = event.clientX - this.startX; // Positive delta = wider panel (cursor moves right)
    const newWidth = Math.max(280, Math.min(800, this.startWidth + deltaX)); // Min 280px, Max 800px
    this.panelWidth.set(newWidth);
  };

  /**
   * Stop resizing
   */
  private onResizeEnd = (): void => {
    this.isResizing = false;
    document.removeEventListener('mousemove', this.onResizeMove);
    document.removeEventListener('mouseup', this.onResizeEnd);
  };

  /**
   * Get display name for selected project
   */
  getSelectedProjectName(): string {
    const project = this.selectedProject();
    return project ? project.name : 'Select a Project';
  }

  /**
   * Toggle project dropdown visibility
   */
  toggleProjectDropdown(): void {
    this.showProjectDropdown.update(value => !value);
  }

  /**
   * Handle project selection from child component
   */
  onProjectSelected(project: ProjectResponse): void {
    // Reset filters when changing projects
    this.filterState.set({ ...DEFAULT_FILTER_STATE });
    this.selectedProject.set(project);
    this.showProjectDropdown.set(false);
    this.projectSelected.emit(project);
    console.log(`✅ Selected TC project: ${project.name} (${project.id})`);
    
    // Load files for the newly selected project
    this.loadProjectFiles(project.id);
  }
  
  /**
   * Select a TC project from dropdown (kept for backward compatibility if needed)
   */
  selectProjectFromDropdown(project: ProjectResponse): void {
    this.onProjectSelected(project);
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
   * Check conversion status for files that need conversion (IFC, RVT, SKP, Tekla)
   * This checks if the TRB converted version is available
   */
  async checkConversionStatusForFiles(files: FSObject[]): Promise<void> {
    const filesToCheck = files.filter(file => this.needsConversion(file));
    
    if (filesToCheck.length === 0) {
      return;
    }
    
    console.log(`🔍 Checking conversion status for ${filesToCheck.length} file(s)...`);
    
    // Check each file in parallel
    const statusChecks = filesToCheck.map(async (file) => {
      try {
        const isConverted = await this.fabUi3DViewerService.isFileConvertedToTRB(file.id);
        const newStatus = new Map(this.fileConversionStatus());
        newStatus.set(file.id, isConverted);
        this.fileConversionStatus.set(newStatus);
        
        console.log(`   ${file.nm}: ${isConverted ? '✅ Converted' : '⚠️ Needs conversion'}`);
      } catch (error) {
        console.warn(`⚠️ Failed to check conversion status for ${file.nm}:`, error);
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
      alert('No project selected. Please select a project first.');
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

    // Set conversion in progress
    const newInProgress = new Map(this.fileConversionInProgress());
    newInProgress.set(file.id, true);
    this.fileConversionInProgress.set(newInProgress);

    try {
      console.log(`🔄 Starting conversion for ${file.nm}...`);
      
      // Convert the file using the service
      await this.fabUi3DViewerService.convertFileToTRB(project as any, file as any);
      
      console.log(`✅ Conversion complete for ${file.nm}`);
      
      // Update conversion status
      const newStatus = new Map(this.fileConversionStatus());
      newStatus.set(file.id, true);
      this.fileConversionStatus.set(newStatus);
      
      alert(`Conversion complete!\n\n${file.nm} is now ready to view in 3D.`);
    } catch (error: any) {
      console.error(`❌ Conversion failed for ${file.nm}:`, error);
      alert(
        `Conversion failed.\n\n` +
        `Error: ${error.message || 'Unknown error'}\n\n` +
        `Please try opening this file in Trimble Connect Web first.`
      );
    } finally {
      // Clear conversion in progress
      const newInProgress = new Map(this.fileConversionInProgress());
      newInProgress.delete(file.id);
      this.fileConversionInProgress.set(newInProgress      );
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
      this.assemblyFacade.generateAssemblyPreview(
        elementIds,
        'current-model', // TODO: Get actual model ID
        this.selectedDomain()
      );
    }
  }
  
  /**
   * Create assembly from selected elements
   */
  createAssembly(): void {
    const elementIds = this.selectedElementIds();
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'model-panel.component.ts:createAssembly',message:'Creating assembly',data:{elementIdsCount:elementIds.length,assemblyName:this.assemblyName(),domain:this.selectedDomain()},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H2-validation'})}).catch(()=>{});
    // #endregion
    if (elementIds.length === 0 || !this.assemblyName()) {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'model-panel.component.ts:createAssembly',message:'Validation failed - early return',data:{elementIdsCount:elementIds.length,hasName:!!this.assemblyName()},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H2-validation'})}).catch(()=>{});
      // #endregion
      return;
    }

    // Get used colors for generating a new one
    const usedColors = this.allAssemblies()
      .map((s) => s.assemblyColor)
      .filter((c): c is string => !!c);

    const request: AssemblyCreateRequest = {
      name: this.assemblyName(),
      elementIds,
      modelId: 'current-model', // TODO: Get actual model ID
      domain: this.selectedDomain(),
      color: getNextAssemblyColor(usedColors),
    };

    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'model-panel.component.ts:createAssembly',message:'Calling facade.createAssembly',data:{request:{name:request.name,elementCount:request.elementIds.length,domain:request.domain,color:request.color}},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H3-facade'})}).catch(()=>{});
    // #endregion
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
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'model-panel.component.ts:onAssembliesCreateRequested',message:'Create requested',data:{showCreateForm:this.showCreateForm(),assemblyName:this.assemblyName(),selectedElementCount:this.selectedElementIds().length},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H1-create-flow'})}).catch(()=>{});
    // #endregion
    if (this.showCreateForm()) {
      // Already in create mode, create the assembly
      this.createAssembly();
    } else {
      // Open create form
      this.openAssembliesCreate();
    }
  }
  
  /**
   * Handle domain selection
   */
  onDomainSelect(domain: DomainType): void {
    this.selectedDomain.set(domain);
    // Regenerate preview with new domain
    if (this.selectedElementIds().length > 0) {
      this.generatePreview();
    }
  }
  
  /**
   * Click on assembly item
   */
  onAssemblyClick(assembly: IFabItem): void {
    this.assemblyFacade.setActiveAssembly(assembly.id);
  }
  
  /**
   * Highlight assembly
   */
  onAssemblyHighlight(assembly: IFabItem): void {
    this.assemblyFacade.highlightAssembly(assembly.id, assembly.assemblyColor);
  }
  
  /**
   * Isolate assembly
   */
  onAssemblyIsolate(assembly: IFabItem): void {
    this.assemblyFacade.isolateAssembly(assembly.id);
  }
  
  /**
   * Show all assemblies
   */
  onShowAllAssemblies(): void {
    this.assemblyFacade.showAllAssemblies();
    this.assemblyFacade.clearHighlight();
  }
  
  /**
   * Handle assembly create request from new assemblies tab
   */
  onAssemblyCreateRequest(request: AssemblyCreateRequest): void {
    // The assemblies-tab component now handles the creation directly via the facade
    // This handler is for any additional logic the parent needs to perform
    console.log('Assembly create request:', request);
  }
  
  /**
   * Handle assembly delete request
   */
  onAssemblyDelete(assembly: IFabItem): void {
    // The assemblies-tab component handles the deletion directly via the facade
    // This handler is for any additional logic the parent needs to perform
    console.log('Assembly deleted:', assembly.name);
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
   * Handle work package create request
   */
  onWorkPackageCreateRequested(): void {
    // TODO: Implement work package creation
    console.log('Work package create requested');
  }
  
  /**
   * Handle work package click
   */
  onWorkPackageClick(wp: IFabItem): void {
    // TODO: Implement work package selection/viewing
    console.log('Work package clicked:', wp.name);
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
      const viewer = this.viewerIntegration.getViewerInstance();
      if (!viewer) {
        this.bomError.set('Viewer not available');
        this.bomLoading.set(false);
        return;
      }
      
      console.log('🔍 Loading BOM - checking viewer API methods...');
      const relevantMethods = Object.keys(viewer).filter(k => 
        k.toLowerCase().includes('object') || 
        k.toLowerCase().includes('element') ||
        k.toLowerCase().includes('query') ||
        k.toLowerCase().includes('get') ||
        k.toLowerCase().includes('property') ||
        k.toLowerCase().includes('select') ||
        k.toLowerCase().includes('model')
      );
      console.log('   Available relevant methods:', relevantMethods);
      const allMethods = Object.keys(viewer);
      console.log('   All viewer methods (first 30):', allMethods.slice(0, 30));
      console.log('   All viewer methods (full list):', allMethods);
      
      // Try to find properties panel component
      const viewerElement = document.querySelector('tc-fab-viewer-3d');
      if (viewerElement) {
        console.log('   📋 Found tc-fab-viewer-3d element');
        const web3dViewer = viewerElement.querySelector('web3d-viewer');
        if (web3dViewer) {
          console.log('   📋 Found web3d-viewer element');
          // Check if properties panel is accessible
          const propsPanel = (web3dViewer as any).propertiesPanel || (web3dViewer as any).properties;
          if (propsPanel) {
            console.log('   📋 Found properties panel:', Object.keys(propsPanel));
          }
        }
      }
      
      // Get all loaded models (getModels returns an array directly, not a Promise)
      const models = viewer.getModels?.() || [];
      console.log(`📦 Found ${models?.length || 0} loaded model(s)`);
      
      // Use mock data for now (as per user requirement)
      // TODO: Replace with real viewer data when available
      if (!models || models.length === 0) {
        console.log('📋 No models loaded, using mock BOM data');
        // Use setTimeout to avoid blocking the UI thread with large data generation
        setTimeout(() => {
          try {
            const { items } = generateMockBOMData(500); // Reduced from 1000 to 500 for better performance
            // Convert BOMItem[] to bomParts format
            const mockParts = items.map(item => ({
              id: item.id,
              externalId: item.globalId,
              modelId: 'mock-model',
              modelName: 'Mock Model',
              partNumber: item.partNumber,
              name: item.name,
              familyName: item.familyName,
              dimensions: item.size || item.length?.toString() || '-',
              size: item.size || '-',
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
              zone: item.zone
            }));
            this.bomParts.set(mockParts);
            console.log(`📋 Loaded ${mockParts.length} mock BOM parts`);
          } catch (error) {
            console.error('❌ Error generating mock BOM data:', error);
            this.bomError.set('Failed to generate mock BOM data');
          } finally {
            this.bomLoading.set(false);
          }
        }, 0);
        return;
      }
      
      // Get all parts from all models
      const allParts: any[] = [];
      
      for (const model of models) {
        console.log(`🔍 Loading parts from model: ${model.modelId || model.id}`);
        try {
          // Try multiple methods to get objects
          let parts: any[] = [];
          let methodUsed = '';
          
          // Method 1: viewer.getObjects(modelId)
          if (viewer.getObjects && typeof viewer.getObjects === 'function') {
            try {
              parts = await viewer.getObjects(model.modelId);
              methodUsed = 'getObjects';
              console.log(`   ✅ Using getObjects() - found ${parts?.length || 0} parts`);
            } catch (e) {
              console.log(`   ⚠️ getObjects() failed:`, e);
            }
          }
          
          // Method 2: viewer.getAllObjects(modelId)
          if (parts.length === 0 && viewer.getAllObjects && typeof viewer.getAllObjects === 'function') {
            try {
              parts = await viewer.getAllObjects(model.modelId);
              methodUsed = 'getAllObjects';
              console.log(`   ✅ Using getAllObjects() - found ${parts?.length || 0} parts`);
            } catch (e) {
              console.log(`   ⚠️ getAllObjects() failed:`, e);
            }
          }
          
          // Method 3: viewer.queryObjects({ modelId })
          if (parts.length === 0 && viewer.queryObjects && typeof viewer.queryObjects === 'function') {
            try {
              const result = await viewer.queryObjects({ modelId: model.modelId });
              parts = result?.objects || result || [];
              methodUsed = 'queryObjects';
              console.log(`   ✅ Using queryObjects() - found ${parts?.length || 0} parts`);
            } catch (e) {
              console.log(`   ⚠️ queryObjects() failed:`, e);
            }
          }
          
          // Method 4: viewer.getObjects() without modelId (all objects)
          if (parts.length === 0 && viewer.getObjects && typeof viewer.getObjects === 'function') {
            try {
              parts = await viewer.getObjects();
              methodUsed = 'getObjects() (no modelId)';
              console.log(`   ✅ Using getObjects() (no modelId) - found ${parts?.length || 0} parts`);
              // Filter by modelId if available
              if (model.modelId && parts.length > 0) {
                parts = parts.filter((p: any) => p.modelId === model.modelId || !p.modelId);
              }
            } catch (e) {
              console.log(`   ⚠️ getObjects() (no modelId) failed:`, e);
            }
          }
          
          // Method 5: model.getObjects()
          if (parts.length === 0 && model.getObjects && typeof model.getObjects === 'function') {
            try {
              parts = await model.getObjects();
              methodUsed = 'model.getObjects()';
              console.log(`   ✅ Using model.getObjects() - found ${parts?.length || 0} parts`);
            } catch (e) {
              console.log(`   ⚠️ model.getObjects() failed:`, e);
            }
          }
          
          // Method 6: Try to get objects via selection API (select all)
          if (parts.length === 0 && viewer.selectObjects && typeof viewer.selectObjects === 'function') {
            try {
              // Try selecting all objects
              await viewer.selectObjects({ modelId: model.modelId, selectAll: true });
              const selection = viewer.getSelection?.();
              if (selection && selection.length > 0) {
                parts = selection;
                methodUsed = 'selectObjects + getSelection';
                console.log(`   ✅ Using selectObjects() + getSelection() - found ${parts?.length || 0} parts`);
              }
            } catch (e) {
              console.log(`   ⚠️ selectObjects() method failed:`, e);
            }
          }
          
          // Method 7: Try to iterate through objects using forEach or similar
          if (parts.length === 0 && viewer.forEachObject && typeof viewer.forEachObject === 'function') {
            try {
              const collectedParts: any[] = [];
              await viewer.forEachObject(model.modelId, (obj: any) => {
                collectedParts.push(obj);
              });
              if (collectedParts.length > 0) {
                parts = collectedParts;
                methodUsed = 'forEachObject';
                console.log(`   ✅ Using forEachObject() - found ${parts.length} parts`);
              }
            } catch (e) {
              console.log(`   ⚠️ forEachObject() failed:`, e);
            }
          }
          
          // Method 8: Try to get objects from model's object tree/hierarchy
          if (parts.length === 0 && model.objects && Array.isArray(model.objects)) {
            parts = model.objects;
            methodUsed = 'model.objects';
            console.log(`   ✅ Using model.objects - found ${parts.length} parts`);
          }
          
          // Method 9: Try to access objects through scene graph or tree
          if (parts.length === 0 && viewer.getSceneGraph && typeof viewer.getSceneGraph === 'function') {
            try {
              const sceneGraph = await viewer.getSceneGraph(model.modelId);
              if (sceneGraph && sceneGraph.objects) {
                parts = Array.isArray(sceneGraph.objects) ? sceneGraph.objects : Object.values(sceneGraph.objects);
                methodUsed = 'getSceneGraph';
                console.log(`   ✅ Using getSceneGraph() - found ${parts.length} parts`);
              }
            } catch (e) {
              console.log(`   ⚠️ getSceneGraph() failed:`, e);
            }
          }
          
          // Method 10: Try to get all objects by querying with empty filter
          if (parts.length === 0 && viewer.query && typeof viewer.query === 'function') {
            try {
              const result = await viewer.query({ modelId: model.modelId });
              parts = result?.objects || result?.results || result || [];
              methodUsed = 'query';
              console.log(`   ✅ Using query() - found ${parts.length} parts`);
            } catch (e) {
              console.log(`   ⚠️ query() failed:`, e);
            }
          }
          
          // Method 11: Try to get objects from properties panel data
          // The properties panel might have access to all objects
          if (parts.length === 0 && viewer.getPropertiesPanelData && typeof viewer.getPropertiesPanelData === 'function') {
            try {
              const panelData = await viewer.getPropertiesPanelData();
              if (panelData && panelData.objects) {
                parts = Array.isArray(panelData.objects) ? panelData.objects : Object.values(panelData.objects);
                methodUsed = 'getPropertiesPanelData';
                console.log(`   ✅ Using getPropertiesPanelData() - found ${parts.length} parts`);
              }
            } catch (e) {
              console.log(`   ⚠️ getPropertiesPanelData() failed:`, e);
            }
          }
          
          // Method 12: Try to access objects through the model's internal structure
          if (parts.length === 0 && (model as any).__objects) {
            parts = (model as any).__objects;
            methodUsed = 'model.__objects';
            console.log(`   ✅ Using model.__objects - found ${parts.length} parts`);
          }
          
          // Method 13: Traverse scene graph from model.root
          if (parts.length === 0 && (model as any).root) {
            try {
              console.log(`   🔍 Model has 'root' property, traversing scene graph...`);
              const root = (model as any).root;
              console.log(`   📋 Root node keys:`, Object.keys(root));
              
              // Recursive function to traverse scene graph
              const traverseNode = (node: any, collected: any[]): void => {
                if (!node) return;
                
                // Check if this node is an object/part (has geometry, mesh, or object properties)
                if (node.geometry || node.mesh || node.object || node.element || 
                    node.type || node.name || node.id || node.objectId ||
                    node.userData) {
                  collected.push(node);
                }
                
                // Traverse children
                if (node.children && Array.isArray(node.children)) {
                  for (const child of node.children) {
                    traverseNode(child, collected);
                  }
                } else if (node.children && typeof node.children === 'object') {
                  // Children might be an object/map
                  for (const key in node.children) {
                    traverseNode(node.children[key], collected);
                  }
                }
                
                // Check for other common child properties
                if (node.childNodes) {
                  for (const child of node.childNodes) {
                    traverseNode(child, collected);
                  }
                }
              };
              
              const collectedNodes: any[] = [];
              traverseNode(root, collectedNodes);
              
              if (collectedNodes.length > 0) {
                parts = collectedNodes;
                methodUsed = 'traverse scene graph (model.root)';
                console.log(`   ✅ Traversed scene graph - found ${collectedNodes.length} nodes`);
              }
            } catch (e) {
              console.log(`   ⚠️ Scene graph traversal failed:`, e);
            }
          }
          
          // Method 14: Try to use model._api if available
          if (parts.length === 0 && (model as any)._api) {
            try {
              console.log(`   🔍 Model has '_api' property, checking API methods...`);
              const api = (model as any)._api;
              console.log(`   📋 _api keys:`, Object.keys(api));
              
              // Try common API methods
              if (api.getObjects && typeof api.getObjects === 'function') {
                parts = await api.getObjects();
                methodUsed = 'model._api.getObjects()';
                console.log(`   ✅ Using model._api.getObjects() - found ${parts.length} parts`);
              } else if (api.getAllObjects && typeof api.getAllObjects === 'function') {
                parts = await api.getAllObjects();
                methodUsed = 'model._api.getAllObjects()';
                console.log(`   ✅ Using model._api.getAllObjects() - found ${parts.length} parts`);
              } else if (api.query && typeof api.query === 'function') {
                const result = await api.query({});
                parts = result?.objects || result || [];
                methodUsed = 'model._api.query()';
                console.log(`   ✅ Using model._api.query() - found ${parts.length} parts`);
              }
            } catch (e) {
              console.log(`   ⚠️ model._api access failed:`, e);
            }
          }
          
          // Method 15: Try to get objects by iterating through all possible IDs
          // This is a last resort - try to get objects by ID if we can find object IDs somehow
          if (parts.length === 0) {
            // Check if we can get object IDs from somewhere
            try {
              // Try to get object count first
              if (viewer.getObjectCount && typeof viewer.getObjectCount === 'function') {
                const count = await viewer.getObjectCount(model.modelId);
                console.log(`   📊 Model has ${count} objects (but can't retrieve them via API)`);
              }
            } catch (e) {
              // Ignore
            }
          }
          
          if (parts.length === 0) {
            console.warn(`   ⚠️ No parts found for model ${model.modelId} - no working API method found`);
            console.log(`   Model object keys:`, Object.keys(model));
            console.log(`   Model object structure:`, {
              modelId: model.modelId,
              id: model.id,
              name: model.name,
              keys: Object.keys(model),
              hasObjects: !!(model as any).objects,
              hasObjectIds: !!(model as any).objectIds,
              hasElements: !!(model as any).elements,
              hasNodes: !!(model as any).nodes,
              hasTree: !!(model as any).tree,
              hasScene: !!(model as any).scene,
              hasRoot: !!(model as any).root,
              hasApi: !!(model as any)._api,
            });
            
            // Try scene graph traversal if root exists
            if ((model as any).root) {
              try {
                console.log(`   🔍 Attempting scene graph traversal from root...`);
                const root = (model as any).root;
                const traverseNode = (node: any, collected: any[]): void => {
                  if (!node) return;
                  if (node.geometry || node.mesh || node.object || node.element || 
                      node.type || node.name || node.id || node.objectId || node.userData) {
                    collected.push(node);
                  }
                  if (node.children) {
                    if (Array.isArray(node.children)) {
                      node.children.forEach((child: any) => traverseNode(child, collected));
                    } else if (typeof node.children === 'object') {
                      Object.values(node.children).forEach((child: any) => traverseNode(child, collected));
                    }
                  }
                  if (node.childNodes) {
                    node.childNodes.forEach((child: any) => traverseNode(child, collected));
                  }
                };
                const collectedNodes: any[] = [];
                traverseNode(root, collectedNodes);
                if (collectedNodes.length > 0) {
                  parts = collectedNodes;
                  methodUsed = 'traverse scene graph (fallback)';
                  console.log(`   ✅ Traversed scene graph (fallback) - found ${collectedNodes.length} nodes`);
                }
              } catch (e) {
                console.log(`   ⚠️ Scene graph traversal (fallback) failed:`, e);
              }
            }
            
            // Try to access viewer's internal state
            if ((viewer as any).__models) {
              console.log(`   📋 Found viewer.__models, checking for objects...`);
              const internalModel = (viewer as any).__models[model.modelId];
              if (internalModel) {
                console.log(`   📋 Internal model keys:`, Object.keys(internalModel));
                if (internalModel.objects) {
                  parts = Array.isArray(internalModel.objects) 
                    ? internalModel.objects 
                    : Object.values(internalModel.objects);
                  methodUsed = 'viewer.__models[].objects';
                  console.log(`   ✅ Using viewer.__models - found ${parts.length} parts`);
                }
              }
            }
            
            // Try to access through viewer's scene or world
            if (parts.length === 0 && (viewer as any).scene) {
              try {
                const scene = (viewer as any).scene;
                if (scene.models && scene.models[model.modelId]) {
                  const sceneModel = scene.models[model.modelId];
                  if (sceneModel.objects) {
                    parts = Array.isArray(sceneModel.objects) 
                      ? sceneModel.objects 
                      : Object.values(sceneModel.objects);
                    methodUsed = 'viewer.scene.models[].objects';
                    console.log(`   ✅ Using viewer.scene - found ${parts.length} parts`);
                  }
                }
              } catch (e) {
                console.log(`   ⚠️ viewer.scene access failed:`, e);
              }
            }
            // Try to see if model has any object-related properties
            if ((model as any).objectIds) {
              console.log(`   📋 Found objectIds property, trying to get objects by ID...`);
              const objectIds = (model as any).objectIds;
              if (Array.isArray(objectIds) && objectIds.length > 0) {
                // Try to get each object by ID
                const collectedParts: any[] = [];
                for (const objId of objectIds.slice(0, 100)) { // Limit to first 100 to avoid timeout
                  try {
                    if (viewer.getObject && typeof viewer.getObject === 'function') {
                      const obj = await viewer.getObject(objId);
                      if (obj) collectedParts.push(obj);
                    } else if (viewer.getObjectById && typeof viewer.getObjectById === 'function') {
                      const obj = await viewer.getObjectById(objId);
                      if (obj) collectedParts.push(obj);
                    }
                  } catch (e) {
                    // Skip this object
                  }
                }
                if (collectedParts.length > 0) {
                  parts = collectedParts;
                  methodUsed = 'getObject by ID (from objectIds)';
                  console.log(`   ✅ Using getObject by ID - found ${parts.length} parts (of ${objectIds.length} total)`);
                }
              }
            }
            
            if (parts.length === 0) {
              continue;
            }
          }
          
          console.log(`   📋 Processing ${parts.length} parts from model ${model.modelId} (method: ${methodUsed})`);
          
            // Process each part to extract BOM information
            for (const part of parts) {
              // Get properties if available
              let properties = part.properties || {};
              
              // If part is a scene graph node, it might have different structure
              if (part.userData) {
                properties = { ...properties, ...part.userData };
              }
              
              // Try to get properties from viewer API (always try, not just if empty)
              const partId = part.id || part.elementId || part.objectId || part.guid || part.name;
              if (viewer.getObjectProperties && partId) {
                try {
                  const apiProperties = await viewer.getObjectProperties(partId);
                  if (apiProperties) {
                    properties = { ...properties, ...apiProperties };
                  }
                } catch (e) {
                  // Ignore errors getting properties
                }
              }
              
              // Extract Family Name (IFC Family or Type)
              const familyName = properties?.IfcFamily || 
                                 properties?.IFCFamily ||
                                 properties?.ifcFamily ||
                                 properties?.Family ||
                                 properties?.family ||
                                 properties?.Type ||
                                 properties?.type ||
                                 properties?.IfcType ||
                                 properties?.IFCType ||
                                 properties?.ifcType ||
                                 part.ifcType ||
                                 part.type ||
                                 'Unknown';
              
              // Extract dimensions/size from bounding box or properties
              let dimensions = '';
              let size = '';
              
              // Try bounding box first
              if (part.boundingBox) {
                const bb = part.boundingBox;
                const width = Math.abs((bb.max?.x || bb.maxX || 0) - (bb.min?.x || bb.minX || 0));
                const height = Math.abs((bb.max?.y || bb.maxY || 0) - (bb.min?.y || bb.minY || 0));
                const depth = Math.abs((bb.max?.z || bb.maxZ || 0) - (bb.min?.z || bb.minZ || 0));
                if (width > 0 || height > 0 || depth > 0) {
                  // Convert mm to inches
                  const widthIn = (width / 25.4).toFixed(1);
                  const heightIn = (height / 25.4).toFixed(1);
                  const depthIn = (depth / 25.4).toFixed(1);
                  dimensions = `${widthIn}" × ${heightIn}" × ${depthIn}"`;
                  size = `${widthIn}"W × ${heightIn}"H × ${depthIn}"D`;
                }
              }
              
              // Try properties for dimensions
              if (!dimensions) {
                const length = properties?.Length || properties?.length || properties?.LENGTH;
                const width = properties?.Width || properties?.width || properties?.WIDTH;
                const height = properties?.Height || properties?.height || properties?.HEIGHT;
                const diameter = properties?.Diameter || properties?.diameter || properties?.DIAMETER;
                
                if (diameter) {
                  const diaIn = (parseFloat(String(diameter)) / 25.4).toFixed(1);
                  dimensions = `Ø${diaIn}"`;
                  size = `Diameter: ${diaIn}"`;
                } else if (length && width && height) {
                  const lenIn = (parseFloat(String(length)) / 25.4).toFixed(1);
                  const widIn = (parseFloat(String(width)) / 25.4).toFixed(1);
                  const heiIn = (parseFloat(String(height)) / 25.4).toFixed(1);
                  dimensions = `${lenIn}" × ${widIn}" × ${heiIn}"`;
                  size = `${lenIn}"L × ${widIn}"W × ${heiIn}"H`;
                } else if (length) {
                  const lenIn = (parseFloat(String(length)) / 25.4).toFixed(1);
                  dimensions = `${lenIn}"`;
                  size = `Length: ${lenIn}"`;
                }
              }
              
              // Extract material
              const material = properties?.Material || 
                               properties?.material ||
                               properties?.MATERIAL ||
                               properties?.MaterialName ||
                               properties?.materialName ||
                               properties?.MaterialType ||
                               properties?.materialType ||
                               part.material ||
                               '';
              
              // Extract Part Number
              const partNumber = properties?.PartNumber ||
                                 properties?.partNumber ||
                                 properties?.PART_NUMBER ||
                                 properties?.Part_Number ||
                                 properties?.ItemNumber ||
                                 properties?.itemNumber ||
                                 properties?.Tag ||
                                 properties?.tag ||
                                 properties?.Mark ||
                                 properties?.mark ||
                                 part.partNumber ||
                                 part.tag ||
                                 part.mark ||
                                 '';
              
              // Extract name/description (what they're trying to build)
              const partName = properties?.Name ||
                               properties?.name ||
                               properties?.NAME ||
                               properties?.Description ||
                               properties?.description ||
                               properties?.DESCRIPTION ||
                               properties?.LongName ||
                               properties?.longName ||
                               part.name ||
                               part.objectName ||
                               part.elementName ||
                               familyName;
              
              const bomPart = {
                id: part.id || part.elementId || part.objectId || part.guid || part.name || `part-${Date.now()}-${Math.random()}`,
                externalId: part.externalId || part.guid || part.id || part.name || '',
                modelId: model.modelId || model.id || '',
                modelName: model.name || model.modelId || 'Unknown Model',
                partNumber: partNumber || '-',
                name: partName,
                familyName: familyName,
                dimensions: dimensions || size || '-',
                size: size || dimensions || '-',
                material: material || '-',
                properties: properties,
                // Add category inference from familyName or properties
                category: properties?.Category || properties?.category || properties?.Type || properties?.type || null,
                // Add status if available
                status: properties?.Status || properties?.status || null,
                // Add location data if available
                floor: properties?.Floor || properties?.floor || properties?.Level || properties?.level || null,
                area: properties?.Area || properties?.area || null,
                zone: properties?.Zone || properties?.zone || null,
                // Add work package/assembly if available
                workPackageId: properties?.WorkPackageId || properties?.workPackageId || null,
                workPackageName: properties?.WorkPackageName || properties?.workPackageName || null,
                spoolId: properties?.SpoolId || properties?.spoolId || null,
                spoolName: properties?.SpoolName || properties?.spoolName || null,
                assemblyId: properties?.AssemblyId || properties?.assemblyId || null,
                assemblyName: properties?.AssemblyName || properties?.assemblyName || null,
              };
              
              allParts.push(bomPart);
            }
          
          console.log(`   ✅ Processed ${allParts.length} total parts so far`);
        } catch (error: any) {
          console.error(`❌ Failed to load parts from model ${model.modelId}:`, error);
          console.error('   Error details:', error.message, error.stack);
        }
      }
      
      // Sort parts by family name, then by part number/name
      allParts.sort((a, b) => {
        // Sort by family name first
        if (a.familyName !== b.familyName) {
          return a.familyName.localeCompare(b.familyName);
        }
        // Then by part number if available
        if (a.partNumber && b.partNumber) {
          return a.partNumber.localeCompare(b.partNumber);
        }
        // Then by name
        return a.name.localeCompare(b.name);
      });
      
      this.bomParts.set(allParts);
      console.log(`📋 BOM loaded: ${allParts.length} individual parts from ${models.length} model(s)`);
    } catch (error: any) {
      console.error('❌ Error loading BOM:', error);
      console.error('   Error stack:', error.stack);
      this.bomError.set(error.message || 'Failed to load BOM');
    } finally {
      this.bomLoading.set(false);
    }
  }
  
  /**
   * Get unique part types for filtering
   */
  getUniquePartTypes(): string[] {
    const types = new Set(this.bomParts().map(p => p.type).filter(Boolean));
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

