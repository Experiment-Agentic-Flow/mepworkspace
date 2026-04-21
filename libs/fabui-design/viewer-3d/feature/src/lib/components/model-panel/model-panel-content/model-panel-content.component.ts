import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  HostListener,
  inject,
  Inject,
  input,
  output,
  signal,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AssemblyCreateRequest,
  AssemblyFacade,
  AssemblyPreview,
  AssemblyStatusType,
  DomainType,
  FabUi3DViewerService,
  getStatusColor,
  IFabItem,
  ViewerIntegrationService,
  ViewerStateMachineService,
} from '@hcworkspace/fabui-design/shared/data-access';
import { ProjectsActions, ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { Project } from '@hcworkspace/shared/platform/projects/model';
import { TRIMBLE_CONNECT_API_URI } from '@hcworkspace/shared/platform/tokens';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { FSObject } from 'trimble-connect-sdk';
import type { Project as TcProject } from 'trimble-connect-sdk';
import { generateMockBOMData } from '../../bom-panel/bom-mock-data';
import { AppearanceTabComponent } from '../appearance-tab/appearance-tab.component';
import {
  ColorByMode,
  MeasurementsSettings,
  TagsSettings,
  TransparencySettings,
} from '../appearance-tab/appearance.models';
import { AssembliesTabComponent } from '../assemblies-tab/assemblies-tab.component';
import { countActiveFilterCategories, DEFAULT_FILTER_STATE, ModelFilterState } from '../filters-tab/filter.models';
import { FiltersTabComponent } from '../filters-tab/filters-tab.component';
import { ModelPanelProjectSelectorComponent } from '../model-panel-project-selector/model-panel-project-selector.component';
import { ModelsTabComponent } from '../models-tab/models-tab.component';
import { WorkPackagesTabComponent } from '../work-packages-tab/work-packages-tab.component';
import { ModelPanelBomPart } from './model-panel-content.models';
import { getVisibleElementIdsForFilters, shouldApplyViewerFilter } from './model-panel-content-filter.utils';
import {
  formatDimensionFromMillimeters,
  getUniquePartTypes,
  groupPartsByModelName,
  mapMockBomItemsToPanelParts,
} from './model-panel-content-bom.utils';
import { checkConversionStatusForFiles, triggerFileConversion } from './model-panel-content-conversion.utils';
import {
  fileNeedsConversion,
  formatFileSizeFromBytes,
  getFileExtensionFromName,
  getModelFilesFromTrimbleFiles,
  getThumbnailById,
  isValid3DModel,
  withModelLoadingState,
} from './model-panel-content-files.utils';
import { resolveErrorMessage } from './model-panel-content-errors.utils';
import {
  applyProjectSelection,
  buildModelVisibilityPayload,
  isModelVisible as isModelVisibleFromContext,
  loadThumbnailUrl,
  shouldHideProjectDropdown,
  withLoadedThumbnail,
} from './model-panel-content-interaction.utils';
import {
  applyCurrentVisualRules as applyVisualRulesFromContext,
  buildAssemblyCreateRequest,
  cancelActiveCreation as cancelActiveCreationWorkflow,
  getAssemblyStatusBadgeColor as getAssemblyStatusBadgeColorValue,
  getAssemblyStatusLabel as getAssemblyStatusLabelValue,
  resetViewerState as resetViewerStateWorkflow,
  setAssemblyName as setAssemblyNameFromEvent,
} from './model-panel-content-assembly.utils';
import { wireModelPanelEffects, wireModelPanelSubscriptions } from './model-panel-content-init.utils';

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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModelPanelContentComponent {
  @ViewChild(WorkPackagesTabComponent) private wpTab?: WorkPackagesTabComponent;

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

  // Assembly UI state inputs from parent (persisted at parent level)
  assemblyShowCreateFormInput = input<boolean>(false);
  assemblyBatchModeEnabledInput = input<boolean>(false);

  // Internal assembly UI state - synced from inputs
  assemblyShowCreateForm = signal<boolean>(false);
  assemblyBatchModeEnabled = signal<boolean>(false);

  // Outputs to emit assembly UI state changes to parent
  assemblyShowCreateFormChanged = output<boolean>();
  assemblyBatchModeEnabledChanged = output<boolean>();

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

  /** True when at least one model is loaded and visible in the viewer */
  hasVisibleModels = computed(() => {
    const visibility = this.modelVisibility();
    return Array.from(visibility.values()).some((v) => v === true);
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
  bomParts = signal<ModelPanelBomPart[]>([]);
  bomLoading = signal(false);
  bomError = signal<string | null>(null);

  private actions$ = inject(Actions);

  constructor(
    private elementRef: ElementRef,
    private projectsFacade: ProjectsFacade,
    private httpClient: HttpClient,
    @Inject(TRIMBLE_CONNECT_API_URI) private connectURI: string
  ) {
    wireModelPanelEffects({
      filterStateInput: () => this.filterStateInput(),
      setFilterState: (state) => this.filterState.set(state),
      assemblyShowCreateFormInput: () => this.assemblyShowCreateFormInput(),
      assemblyBatchModeEnabledInput: () => this.assemblyBatchModeEnabledInput(),
      setAssemblyShowCreateForm: (show) => this.assemblyShowCreateForm.set(show),
      setAssemblyBatchModeEnabled: (enabled) => this.assemblyBatchModeEnabled.set(enabled),
      activeFilterCount: () => this.activeFilterCount(),
      emitActiveFilterCount: (count) => this.activeFilterCountChanged.emit(count),
      colorByMode: () => this.colorByMode(),
      emitColorByMode: (mode) => this.colorByModeOutput.emit(mode),
      activeView: () => this.activeView(),
      viewerStateMachine: this.viewerStateMachine,
      applyCurrentVisualRules: () => this.applyCurrentVisualRules(),
      bomParts: () => this.bomParts(),
      bomLoading: () => this.bomLoading(),
      loadBOM: () => this.loadBOM(),
      selectedElementCount: () => this.selectedElementCount(),
      generatePreview: () => this.generatePreview(),
    });

    wireModelPanelSubscriptions({
      assemblyFacade: this.assemblyFacade,
      projectsFacade: this.projectsFacade,
      actions$: this.actions$,
      allAssemblies: this.allAssemblies,
      activeAssembly: this.activeAssembly,
      selectedElementCount: this.selectedElementCount,
      selectedElementIds: this.selectedElementIds,
      currentPreview: this.currentPreview,
      assemblyName: this.assemblyName,
      assemblyLoading: this.assemblyLoading,
      previewLoading: this.previewLoading,
      allWorkPackages: this.allWorkPackages,
      workPackageLoading: this.workPackageLoading,
      workPackageError: this.workPackageError,
      showCreateForm: this.showCreateForm,
      tcProjects: this.tcProjects,
      selectedProject: this.selectedProject,
      loadingProjects: this.loadingProjects,
      tcFiles: this.tcFiles,
      loadingTCFiles: this.loadingTCFiles,
      projectSelected: this.projectSelected,
      resetCreateForm: () => this.resetCreateForm(),
      loadProjectFiles: (projectId) => this.loadProjectFiles(projectId),
      checkConversionStatusForFiles: (files) => this.checkConversionStatusForFiles(files),
      getFileExtension: (fileName) => this.getFileExtension(fileName),
      loadThumbnail: (fileId) => this.loadThumbnail(fileId),
    });
  }

  initialize(): void {
    if (this.tcProjects().length === 0) {
      this.loadingProjects.set(true);
      this.projectsFacade.loadCustomerProjects();
    }
  }

  loadProjectFiles(projectId: string): void {
    this.loadingTCFiles.set(true);
    this.store.dispatch(ProjectsActions.selectProject(projectId));
    setTimeout(() => this.projectsFacade.getFilesAndFolders(), 100);
  }
  getModelFiles(): FSObject[] {
    return getModelFilesFromTrimbleFiles(this.tcFiles());
  }

  getFileSize(file: FSObject): string {
    return formatFileSizeFromBytes(file.sz || 0);
  }

  switchTab(tab: 'models' | 'assemblies' | 'workPackages' | 'filters' | 'bom'): void {}

  onFilterChanged(newState: ModelFilterState): void {
    this.filterState.set(newState);
    this.filterStateChanged.emit(newState);
    this.applyFiltersToViewer(newState);
  }

  private async applyFiltersToViewer(filterState: ModelFilterState): Promise<void> {
    const parts = this.bomParts();
    if (parts.length === 0) return;

    const visibleElementIds = getVisibleElementIdsForFilters(parts, filterState);
    if (shouldApplyViewerFilter(filterState)) {
      await this.viewerIntegration.applyFilter(visibleElementIds);
    } else {
      await this.viewerIntegration.showAllElements();
    }
  }

  openAssembliesTab(): void {
    this.switchTab('assemblies');
  }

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

  submitWpForm(): void {
    this.wpTab?.submitForm();
  }

  submitAssemblyForm(): void {
    // Assembly form submission is handled inline by the form component's own button
  }

  onModelVisibilityToggled(event: { modelId: string; fileName?: string }): void {
    this.toggleModelVisibility(event.modelId);
  }

  onUploadRequested(): void {}

  onModelMoreOptions(_file: FSObject): void {}

  toggleModelVisibility(modelId: string): void {
    const payload = buildModelVisibilityPayload(modelId, {
      files: this.tcFiles(),
      visibility: this.modelVisibility(),
      loading: this.modelLoading(),
    });
    this.modelLoadingStateChanged.emit(payload.loadingMap);
    this.modelVisibilityChanged.emit({
      modelId,
      visible: payload.visible,
      fileName: payload.fileName,
    });
  }

  isModelVisible(modelId: string): boolean {
    return isModelVisibleFromContext(modelId, {
      files: this.tcFiles(),
      visibility: this.modelVisibility(),
    });
  }

  getFileExtension(fileName: string): string {
    return getFileExtensionFromName(fileName);
  }

  needsConversion(file: FSObject): boolean {
    return fileNeedsConversion(file);
  }

  isValid3DModelFile(file: FSObject): boolean {
    return isValid3DModel(file);
  }

  async loadThumbnail(fileId: string): Promise<void> {
    const thumbnailUrl = await loadThumbnailUrl(this.httpClient, this.connectURI, fileId);
    const nextThumbnails = withLoadedThumbnail(this.fileThumbnails(), fileId, thumbnailUrl);
    if (nextThumbnails) this.fileThumbnails.set(nextThumbnails);
  }

  getThumbnailUrl(fileId: string): string | null {
    return getThumbnailById(this.fileThumbnails(), fileId);
  }

  isModelLoading(modelId: string): boolean {
    return this.modelLoading().get(modelId) ?? false;
  }

  setModelLoading(modelId: string, isLoading: boolean): void {
    this.modelLoadingStateChanged.emit(withModelLoadingState(this.modelLoading(), modelId, isLoading));
  }

  onProjectSelected(project: Project): void {
    applyProjectSelection(project, {
      setFilterState: (state) => this.filterState.set(state),
      setSelectedProject: (selectedProject) => this.selectedProject.set(selectedProject),
      setProjectDropdownOpen: (open) => this.showProjectDropdown.set(open),
      emitProjectSelected: (selectedProject) => this.projectSelected.emit(selectedProject),
      loadProjectFiles: (projectId) => this.loadProjectFiles(projectId),
    });
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (shouldHideProjectDropdown(this.elementRef.nativeElement, event.target, this.showProjectDropdown())) {
      this.showProjectDropdown.set(false);
    }
  }

  async checkConversionStatusForFiles(files: FSObject[]): Promise<void> {
    await checkConversionStatusForFiles(files, {
      service: this.fabUi3DViewerService,
      needsConversion: (file) => this.needsConversion(file),
      currentStatusMap: () => this.fileConversionStatus(),
      setStatusMap: (map) => this.fileConversionStatus.set(map),
    });
  }

  isFileConverted(fileId: string): boolean {
    return this.fileConversionStatus().get(fileId) ?? false;
  }

  isFileConversionInProgress(fileId: string): boolean {
    return this.fileConversionInProgress().get(fileId) ?? false;
  }

  async triggerFileConversion(file: FSObject): Promise<void> {
    await triggerFileConversion(file, {
      service: this.fabUi3DViewerService,
      needsConversion: (candidate) => this.needsConversion(candidate),
      getFileExtension: (name) => this.getFileExtension(name),
      selectedProject: this.selectedProject() as unknown as TcProject | null,
      currentStatusMap: () => this.fileConversionStatus(),
      setStatusMap: (map) => this.fileConversionStatus.set(map),
      currentInProgressMap: () => this.fileConversionInProgress(),
      setInProgressMap: (map) => this.fileConversionInProgress.set(map),
      toastWarning: (message) => this.toastService.warning(message),
      toastSuccess: (message) => this.toastService.success(message),
      toastError: (message) => this.toastService.error(message),
      getErrorMessage: (error, fallback) => resolveErrorMessage(error, fallback),
    });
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
    const request = buildAssemblyCreateRequest(
      this.assemblyName(),
      this.selectedElementIds(),
      this.selectedDomain(),
      this.allAssemblies()
    );
    if (request) this.assemblyFacade.createAssembly(request);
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
    cancelActiveCreationWorkflow({
      assemblyFacade: this.assemblyFacade,
      viewerStateMachine: this.viewerStateMachine,
      viewerIntegration: this.viewerIntegration,
      allAssemblies: this.allAssemblies(),
      allWorkPackages: this.allWorkPackages(),
      colorByMode: this.colorByMode(),
      resetCreateForm: () => this.resetCreateForm(),
      clearCreateFormFlags: () => {
        this.showCreateForm.set(false);
        this.assemblyShowCreateForm.set(false);
        this.assemblyShowCreateFormChanged.emit(false);
      },
    });
  }

  /**
   * Apply the state machine's visual rules using current assembly/WP data.
   * Used after state transitions triggered by tab switches or panel close.
   */
  private applyCurrentVisualRules(): void {
    applyVisualRulesFromContext({
      viewerStateMachine: this.viewerStateMachine,
      viewerIntegration: this.viewerIntegration,
      allAssemblies: this.allAssemblies(),
      allWorkPackages: this.allWorkPackages(),
    });
  }

  /**
   * Reset the viewer state machine to Default and reapply visual rules.
   * Called when the model panel is closed.
   */
  resetViewerState(): void {
    resetViewerStateWorkflow({
      viewerStateMachine: this.viewerStateMachine,
      viewerIntegration: this.viewerIntegration,
      allAssemblies: this.allAssemblies(),
      allWorkPackages: this.allWorkPackages(),
      isCreationMode: this.viewerStateMachine.isCreationMode(),
      onCancelActiveCreation: () => this.cancelActiveCreation(),
    });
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
    const name = setAssemblyNameFromEvent(value, this.assemblyFacade);
    this.assemblyName.set(name);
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
    return getAssemblyStatusLabelValue(assembly);
  }

  /**
   * Get assembly status badge color
   */
  getAssemblyStatusBadgeColor(
    assembly: IFabItem
  ): 'success' | 'warning' | 'danger' | 'primary' | 'secondary' | 'tertiary' {
    return getAssemblyStatusBadgeColorValue(assembly);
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
  onTagsChanged(_settings: TagsSettings): void {
    // silently ignored
  }

  /**
   * Handle measurements settings change from Appearance tab.
   * Placeholder — will be wired to viewer measurements API later.
   */
  onMeasurementsChanged(_settings: MeasurementsSettings): void {
    // silently ignored
  }

  /**
   * Handle transparency settings change from Appearance tab.
   * Placeholder — will be wired to viewer ghosting API later.
   */
  onTransparencyChanged(_settings: TransparencySettings): void {
    // silently ignored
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
    return formatDimensionFromMillimeters(mm);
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

      const { items } = generateMockBOMData(500);
      this.bomParts.set(mapMockBomItemsToPanelParts(items));
    } catch (error: unknown) {
      this.bomError.set(resolveErrorMessage(error, 'Failed to load BOM'));
    } finally {
      this.bomLoading.set(false);
    }
  }

  /**
   * Get unique part types for filtering
   */
  getUniquePartTypes(): string[] {
    return getUniquePartTypes(this.bomParts());
  }

  /**
   * Get parts grouped by model
   */
  getPartsByModel(): Map<string, ModelPanelBomPart[]> {
    return groupPartsByModelName(this.bomParts());
  }
}
