import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Inject,
  input,
  output,
  signal,
  untracked,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import {
  AssemblyCreateRequest,
  AssemblyFacade,
  AssemblyPreview,
  AssemblyStatusType,
  ConnectivityIndexService,
  DataAccessFacade,
  DomainType,
  FabUi3DViewerService,
  getStatusColor,
  IFabItem,
  ModelClassificationService,
  Project as CorsaProject,
  ViewerIntegrationService,
  ViewerState,
  VIEWER_STATE_CONFIGS,
  ViewerStateMachineService,
} from '@hcworkspace/fabui-design/shared/data-access';
import { ModalComponent } from '@hcworkspace/fabui-design/shared/feature';
import {
  ModusWcButtonComponent,
  ModusWcIconComponent,
  ModusWcTextInputComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { extractModusValue, FeatureVisibilityService } from '@hcworkspace/fabui-design/shared/util';
import { ProjectsActions, ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { Project } from '@hcworkspace/shared/platform/projects/model';
import { TRIMBLE_CONNECT_API_URI } from '@hcworkspace/shared/platform/tokens';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { FSObject } from 'trimble-connect-sdk';
import type { Project as TcProject } from 'trimble-connect-sdk';
import { firstValueFrom } from 'rxjs';
import { BomDataService } from '../../bom-panel/bom-data.service';
import type { BomQueryFilterPack } from '../../bom-panel/bom-query-filter-pack';
import { BomQueryWorkerService } from '../../bom-panel/bom-query-worker.service';
import { ViewerModelLoadingService } from '../../../services/viewer-model-loading.service';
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
  enrichBomPartsWithAssemblies,
  enrichBomPartsWithSystemNames,
  enrichBomPartsWithWorkPackages,
  formatDimensionFromMillimeters,
  getUniquePartTypes,
  groupPartsByModelName,
  mapWestminsterBomItemsToPanelParts,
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
import {
  filterTcProjectsLinkedToCorsa,
  wireModelPanelEffects,
  wireModelPanelSubscriptions,
} from './model-panel-content-init.utils';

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
    ModalComponent,
    ModusWcButtonComponent,
    ModusWcIconComponent,
    ModusWcTextInputComponent,
  ],
  templateUrl: './model-panel-content.component.html',
  styleUrls: ['./model-panel-content.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModelPanelContentComponent {
  @ViewChild(WorkPackagesTabComponent) private wpTab?: WorkPackagesTabComponent;
  @ViewChild(ModelsTabComponent) private modelsTab?: ModelsTabComponent;

  // Current active view (from parent component)
  activeView = input<'models' | 'assemblies' | 'workPackages' | 'filters' | 'bom' | 'appearance'>('models');

  /** When true, the project was pre-selected from a dashboard click and the selector is hidden. */
  projectLocked = input<boolean>(false);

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

  // Corsa projects — used to restrict the project selector to TC projects that are
  // actually linked to a Corsa project (via the Corsa `trimbleConnect.projectId`).
  corsaProjects = signal<CorsaProject[]>([]);

  /** TC projects linked to a Corsa project — the only ones shown in the selector. */
  readonly linkedProjects = computed(() => filterTcProjectsLinkedToCorsa(this.tcProjects(), this.corsaProjects()));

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
  looseComponentsClicked = output<{ workPackageId: string; elementIds: string[] }>();
  /**
   * Fires whenever the set of files currently in the simulated Fab ingestion
   * window changes. The 3D viewer mirrors this into its own signal so an
   * in-canvas overlay can track ingesting models that are loaded in view.
   */
  modelIngestionChanged = output<ReadonlySet<string>>();

  /** Requests the parent to switch to a different tab (e.g. after auto-selecting assemblies/WPs). */
  activeViewChangeRequested = output<'models' | 'assemblies' | 'workPackages' | 'filters' | 'bom' | 'appearance'>();

  private store = inject(Store);
  private fabUi3DViewerService = inject(FabUi3DViewerService);
  private assemblyFacade = inject(AssemblyFacade);
  private viewerIntegration = inject(ViewerIntegrationService);
  private viewerStateMachine = inject(ViewerStateMachineService);
  private toastService = inject(MepToastService);
  private bomDataService = inject(BomDataService);
  private bomQueryWorker = inject(BomQueryWorkerService);
  private viewerModelLoading = inject(ViewerModelLoadingService);
  private connectivityIndex = inject(ConnectivityIndexService);
  private modelClassification = inject(ModelClassificationService);
  private destroyRef = inject(DestroyRef);
  private featureVisibility = inject(FeatureVisibilityService);
  private dataAccessFacade = inject(DataAccessFacade);

  /**
   * Simulated duration (ms) for Fab ingestion. While a file id is in
   * {@link modelIngestionInProgress}, the UI shows a progress state on the
   * corresponding row in the New model section and the classification only
   * commits once the timer completes.
   */
  static readonly INGESTION_SIMULATION_MS = 20000;

  /** Template-accessible copy of {@link INGESTION_SIMULATION_MS}. */
  readonly ingestionSimulationMs = ModelPanelContentComponent.INGESTION_SIMULATION_MS;

  /**
   * File ids that are currently being "ingested" as Fab models. Backed by an
   * immutable Set so change detection picks up each add/remove.
   */
  readonly modelIngestionInProgress = signal<ReadonlySet<string>>(new Set());

  private ingestionTimers = new Map<string, ReturnType<typeof setTimeout>>();

  /** Facade store is the single source of truth for WPs and assemblies (seeded + user-created). */
  filtersTabWorkPackages = computed(() => this.allWorkPackages());
  filtersTabAssemblies = computed(() => this.allAssemblies());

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

  /** True once seed merge completes for the current model; hides empty-state flash during initial load. */
  fabricationDataInitialized = signal(false);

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
  private bomLoadInFlight = false;

  private actions$ = inject(Actions);

  private readonly onPointerDownOutside = (ev: Event) => {
    if (!this.showProjectDropdown()) return;
    if ('isTrusted' in ev && ev.isTrusted === false) return;
    for (const node of ev.composedPath()) {
      if (node === this.elementRef.nativeElement) return;
    }
    this.showProjectDropdown.set(false);
  };

  constructor(
    private elementRef: ElementRef,
    private projectsFacade: ProjectsFacade,
    private httpClient: HttpClient,
    @Inject(TRIMBLE_CONNECT_API_URI) private connectURI: string
  ) {
    document.addEventListener('pointerdown', this.onPointerDownOutside, true);
    this.destroyRef.onDestroy(() => {
      document.removeEventListener('pointerdown', this.onPointerDownOutside, true);
    });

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
      setColorByMode: (mode) => this.colorByMode.set(mode),
      emitColorByMode: (mode) => this.colorByModeOutput.emit(mode),
      activeView: () => this.activeView(),
      viewerStateMachine: this.viewerStateMachine,
      applyCurrentVisualRules: () => this.applyCurrentVisualRules(),
      allAssemblies: () => this.allAssemblies(),
      allWorkPackages: () => this.allWorkPackages(),
      bomParts: () => this.bomParts(),
      bomLoading: () => this.bomLoading(),
      loadBOM: () => this.loadBOM(),
      selectedElementCount: () => this.selectedElementCount(),
      generatePreview: () => this.generatePreview(),
    });

    this.viewerStateMachine.visualRulesApplied.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      void this.reapplyBomFiltersAfterVisualRulesIfNeeded();
    });

    // Re-stamp `systemName` onto already-loaded BOM rows once the connectivity index finishes
    // building (BOM may load before the index is ready, especially on first model load).
    effect(() => {
      const mappingCount = this.connectivityIndex.elementIdMappingCount();
      if (mappingCount === 0) return;
      untracked(() => {
        const current = this.bomParts();
        if (current.length === 0) return;
        const enriched = this.enrichWithSystemNames(current);
        if (enriched.some((p, i) => p.systemName !== current[i].systemName)) {
          this.bomParts.set(enriched);
        }
      });
    });

    // Stamp `workPackageId` onto BOM rows by cross-referencing WP children entity IDs
    // with the connectivity index. Runs when WPs change or the index finishes building.
    effect(() => {
      const wps = this.allWorkPackages();
      const mappingCount = this.connectivityIndex.elementIdMappingCount();
      if (wps.length === 0 || mappingCount === 0) return;
      untracked(() => {
        const current = this.bomParts();
        if (current.length === 0) return;
        const enriched = enrichBomPartsWithWorkPackages(
          current, wps, this.connectivityIndex.uniqueIdToEntityId,
        );
        if (enriched.some((p, i) => p.workPackageId !== current[i].workPackageId)) {
          this.bomParts.set(enriched);
        }
      });
    });

    // Stamp `assemblyId` onto BOM rows by cross-referencing assembly children entity IDs
    // with the connectivity index. Runs when assemblies change or the index finishes building.
    effect(() => {
      const assemblies = this.allAssemblies();
      const mappingCount = this.connectivityIndex.elementIdMappingCount();
      if (assemblies.length === 0 || mappingCount === 0) return;
      untracked(() => {
        const current = this.bomParts();
        if (current.length === 0) return;
        const enriched = enrichBomPartsWithAssemblies(
          current, assemblies, this.connectivityIndex.uniqueIdToEntityId,
        );
        if (enriched.some((p, i) => p.assemblyId !== current[i].assemblyId)) {
          this.bomParts.set(enriched);
        }
      });
    });

    // When a model is opened directly from the dashboard (projectLocked), auto-switch
    // to the best available tab once fabrication data is ready.
    let autoSwitched = false;
    effect(() => {
      const locked = this.projectLocked();
      const ready = this.fabricationDataInitialized();
      const assemblies = this.allAssemblies();
      const workPackages = this.allWorkPackages();
      if (!locked || !ready || autoSwitched) return;

      autoSwitched = true;
      untracked(() => {
        if (assemblies.length > 0) {
          this.activeViewChangeRequested.emit('assemblies');
        } else if (workPackages.length > 0) {
          this.activeViewChangeRequested.emit('workPackages');
        }
      });
    });

    wireModelPanelSubscriptions({
      assemblyFacade: this.assemblyFacade,
      projectsFacade: this.projectsFacade,
      dataAccessFacade: this.dataAccessFacade,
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
      fabricationDataInitialized: this.fabricationDataInitialized,
      showCreateForm: this.showCreateForm,
      tcProjects: this.tcProjects,
      corsaProjects: this.corsaProjects,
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

    effect(() => {
      if (!this.viewerModelLoading.hasLoadedModel()) {
        return;
      }
      if (!this.fabricationBomAllowed()) {
        return;
      }
      if (this.bomParts().length > 0 || this.bomLoading() || this.bomError()) {
        return;
      }
      void this.loadBOM();
    });

    effect(() => {
      if (this.fabricationBomAllowed()) {
        return;
      }
      untracked(() => {
        this.bomParts.set([]);
        if (this.showCreateForm()) {
          this.cancelCreate();
        }
        if (this.assemblyShowCreateForm()) {
          this.assemblyShowCreateForm.set(false);
          this.assemblyShowCreateFormChanged.emit(false);
        }
      });
    });

    effect(() => {
      this.modelClassification.setProjectId(this.selectedProject()?.id ?? null);
    });

    effect(() => {
      // Forward the set (cloned) so parents get a plain snapshot on each change.
      this.modelIngestionChanged.emit(new Set(this.modelIngestionInProgress()));
    });

    this.destroyRef.onDestroy(() => {
      for (const timer of this.ingestionTimers.values()) {
        clearTimeout(timer);
      }
      this.ingestionTimers.clear();

      for (const url of this.fileThumbnails().values()) {
        if (url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      }
    });
  }

  /** Corsa + Reference vs Other — reacts to classification overrides. */
  readonly modelsTabSections = computed(() => {
    void this.modelClassification.stateVersion();
    const projectId = this.selectedProject()?.id ?? null;
    const files = getModelFilesFromTrimbleFiles(this.tcFiles());
    const visible = this.modelClassification.filterProjectFiles(projectId, files);
    return this.modelClassification.partitionForModelsTab(projectId, visible, {
      simplifiedIngestion: this.showViewerSimplifiedIngestion(),
    });
  });
  readonly outdatedModelIds = computed(() => {
    void this.modelClassification.stateVersion();
    const projectId = this.selectedProject()?.id ?? null;
    if (!projectId) return new Set<string>();
    const files = getModelFilesFromTrimbleFiles(this.tcFiles());
    const visible = this.modelClassification.filterProjectFiles(projectId, files);
    return this.modelClassification.getOutdatedModelIds(projectId, visible);
  });

  /** True when a visible loaded model is classified as Corsa (fabrication BOM + create flows). */
  readonly fabricationBomAllowed = computed(() => {
    void this.modelClassification.stateVersion();
    void this.viewerModelLoading.hasLoadedModel();
    const projectId = this.selectedProject()?.id ?? null;
    const vis = this.modelVisibility();
    const files = this.tcFiles();
    if (vis.size > 0) {
      return this.modelClassification.hasVisibleFabricationCorsaModel(projectId, vis, files);
    }
    const loaded = this.viewerModelLoading.getLoadedModels();
    return this.modelClassification.hasLoadedFabricationCorsaModel(projectId, loaded, files);
  });
  readonly showViewerAssembliesPanel = this.featureVisibility.isVisible('viewerAssembliesPanel');
  readonly showViewerWorkPackagesPanel = this.featureVisibility.isVisible('viewerWorkPackagesPanel');
  readonly showViewerModelIngestion = this.featureVisibility.isVisible('viewerModelIngestion');
  readonly showViewerSimplifiedIngestion = this.featureVisibility.isVisible('viewerSimplifiedIngestion');
  readonly showViewerFiltersTab = this.featureVisibility.isVisible('viewerFiltersTab');
  readonly showViewerAppearanceTab = this.featureVisibility.isVisible('viewerAppearanceTab');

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
    const raw = getModelFilesFromTrimbleFiles(this.tcFiles());
    return this.modelClassification.filterProjectFiles(this.selectedProject()?.id ?? null, raw);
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

    const revitIds = getVisibleElementIdsForFilters(parts, filterState);
    // Revit UniqueIds -> GUID composites via the export-id derivation (the
    // BOM->3D resolver, review A1/A2). Replaces the descoped connectivity
    // index lookup, which always returned [] and degraded every filter to
    // show-all.
    const viewerElementIds = this.viewerIntegration.resolveToViewerIds(revitIds);
    if (shouldApplyViewerFilter(filterState)) {
      await this.viewerIntegration.applyFilter(viewerElementIds);
    } else {
      await this.viewerIntegration.showAllElements();
    }
  }

  /**
   * `applyVisualRules` always calls `showAllElements()` first, which clears BOM-driven
   * isolation. Re-apply the user's filter when not in a focus state that uses its own
   * silent filter (matches effective config in ViewerStateMachineService.applyVisualRules).
   */
  /**
   * Stamps per-instance "System Name" onto BOM rows by walking each row's
   * `revitElementIds` against the connectivity index (already built per loaded model).
   * No-op when the index is empty (model not loaded yet, or non-fab schedule).
   */
  private enrichWithSystemNames(parts: ModelPanelBomPart[]): ModelPanelBomPart[] {
    return enrichBomPartsWithSystemNames(parts, {
      uniqueIdToEntityId: this.connectivityIndex.uniqueIdToEntityId,
      systemNameCache: this.connectivityIndex.systemNameCache,
    });
  }

  private enrichBomParts(parts: ModelPanelBomPart[]): ModelPanelBomPart[] {
    let enriched = this.enrichWithSystemNames(parts);
    enriched = enrichBomPartsWithWorkPackages(
      enriched, this.allWorkPackages(), this.connectivityIndex.uniqueIdToEntityId,
    );
    enriched = enrichBomPartsWithAssemblies(
      enriched, this.allAssemblies(), this.connectivityIndex.uniqueIdToEntityId,
    );
    return enriched;
  }

  private async reapplyBomFiltersAfterVisualRulesIfNeeded(): Promise<void> {
    const state = this.viewerStateMachine.currentState();
    const baseConfig = VIEWER_STATE_CONFIGS[state];
    const subFocusActive =
      this.viewerStateMachine.isAssemblySubFocusActive() && state === ViewerState.WorkPackageFocus;
    const effectiveConfig = subFocusActive ? VIEWER_STATE_CONFIGS[ViewerState.AssemblyFocus] : baseConfig;
    if (effectiveConfig.silentFilter) {
      return;
    }
    const filterState = this.filterState();
    if (!shouldApplyViewerFilter(filterState) || this.bomParts().length === 0) {
      return;
    }
    await this.applyFiltersToViewer(filterState);
  }

  openAssembliesTab(): void {
    this.switchTab('assemblies');
  }

  openAssembliesCreate(): void {
    if (!this.showViewerAssembliesPanel() || !this.fabricationBomAllowed()) {
      return;
    }
    this.switchTab('assemblies');
    this.showCreateForm.set(true);
    this.assemblyFacade.startAssemblyCreation();
  }

  /** WP ID to open in edit mode when programmatically switching to the WP tab (e.g. deep links). */
  editWorkPackageId = signal<string | undefined>(undefined);

  openWorkPackagesTab(): void {
    this.switchTab('workPackages');
  }

  openWorkPackageEdit(wpId: string): void {
    this.editWorkPackageId.set(wpId);
    this.switchTab('workPackages');
  }

  /**
   * Expand the models-tab accordion section corresponding to the given
   * classification so the row is visible. Forwarded from
   * {@link ModelPanelComponent.expandModelSectionFor}.
   */
  expandModelSectionFor(section: 'new' | 'corsa' | 'other'): void {
    this.modelsTab?.expandSectionFor(section);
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

  onNoNewModelsFound(): void {
    this.toastService.info('No new models found — Corsa is up to date.');
  }

  onModelMoreOptions(_file: FSObject): void {}

  /**
   * File awaiting user confirmation before being promoted to a Corsa model.
   * Promotion kicks off model analysis + BOM extraction, so we surface a modal
   * to explain the impact before committing the classification.
   */
  readonly pendingCorsaClassification = signal<FSObject | null>(null);

  /**
   * File awaiting user confirmation before being demoted FROM a Corsa (Fab) model
   * to any other classification (reference / other) or removal. Demotion discards
   * the Fab ingestion artefacts (bill of materials, assemblies, work-package
   * associations), so we warn the user explicitly before committing.
   */
  readonly pendingCorsaDowngrade = signal<{
    file: FSObject;
    action: 'reference' | 'other' | 'remove';
  } | null>(null);

  /**
   * Destructive-action verification phrase. The user must type this verbatim
   * (case-insensitive, trimmed) to enable the confirm button in the Fab
   * downgrade modal. Surfaced as a constant so the template and the matcher
   * stay in lockstep.
   */
  static readonly CORSA_DOWNGRADE_CONFIRM_PHRASE = 'delete';

  /** Current typed value of the Fab-downgrade verification input. */
  readonly corsaDowngradeConfirmInput = signal('');

  /**
   * True once the user has typed the verification phrase. Bound to the
   * `[disabled]` state of the destructive confirm button.
   */
  readonly canConfirmCorsaDowngrade = computed(() => {
    const typed = this.corsaDowngradeConfirmInput().trim().toLowerCase();
    return typed === ModelPanelContentComponent.CORSA_DOWNGRADE_CONFIRM_PHRASE;
  });

  onModelClassificationAction(
    file: FSObject,
    action: 'corsa' | 'reference' | 'other' | 'remove',
  ): void {
    const pid = this.selectedProject()?.id;
    if (!pid) return;
    const simplifiedIngestion = this.showViewerSimplifiedIngestion();

    // In simplified mode, "Yes" should always execute without depending on
    // the legacy ingestion visibility flag.
    if (action === 'corsa' && simplifiedIngestion) {
      this.startFabIngestionSimulation(pid, file);
      return;
    }

    // Legacy (non-simplified) ingest action still depends on ingestion flag.
    if (action === 'corsa' && !this.showViewerModelIngestion()) {
      this.toastService.info('Model ingestion is currently disabled.');
      return;
    }

    const current = this.modelClassification.getEffectiveClassification(pid, file.id, file.nm || '');

    // Demoting from Fab → anything else clears BOM/assembly/WP data derived from
    // the ingestion. Gate behind an explicit typed confirmation.
    if (current === 'corsa' && action !== 'corsa') {
      this.corsaDowngradeConfirmInput.set('');
      this.pendingCorsaDowngrade.set({ file, action });
      return;
    }

    // Promoting → Fab triggers analysis + BOM extraction. Gate behind confirm.
    if (action === 'corsa' && current !== 'corsa') {
      this.pendingCorsaClassification.set(file);
      return;
    }

    this.applyClassificationAction(pid, file, action);
  }

  /**
   * Apply a classification action without any confirmation prompts. Shared by
   * {@link onModelClassificationAction} (direct path) and the confirmation
   * handlers (after the user accepts the warning).
   */
  private applyClassificationAction(
    projectId: string,
    file: FSObject,
    action: 'corsa' | 'reference' | 'other' | 'remove',
  ): void {
    const displayName = file.nm || 'Model';
    if (action === 'remove') {
      if (this.isModelVisible(file.id)) {
        this.toggleModelVisibility(file.id);
      }
      this.modelClassification.removeFromProject(projectId, file.id);
      this.toastService.info(`${displayName} removed from this project.`);
      return;
    }
    this.modelClassification.classify(projectId, file.id, action, file.nm, file.vid);
    if (action === 'reference') {
      this.toastService.success(`${displayName} marked as a reference model.`);
    } else if (action === 'other') {
      this.toastService.success(`${displayName} moved to Other models.`);
    }
  }

  confirmCorsaClassification(): void {
    const file = this.pendingCorsaClassification();
    const pid = this.selectedProject()?.id;
    this.pendingCorsaClassification.set(null);
    if (!file || !pid) return;
    this.startFabIngestionSimulation(pid, file);
  }

  cancelCorsaClassification(): void {
    this.pendingCorsaClassification.set(null);
  }

  confirmCorsaDowngrade(): void {
    // Guard against programmatic / hotkey invocation — the typed phrase is the
    // source of truth for whether the destructive action should proceed.
    if (!this.canConfirmCorsaDowngrade()) return;
    const pending = this.pendingCorsaDowngrade();
    this.pendingCorsaDowngrade.set(null);
    this.corsaDowngradeConfirmInput.set('');
    if (!pending) return;
    const pid = this.selectedProject()?.id;
    if (!pid) return;
    this.applyClassificationAction(pid, pending.file, pending.action);
  }

  cancelCorsaDowngrade(): void {
    this.pendingCorsaDowngrade.set(null);
    this.corsaDowngradeConfirmInput.set('');
  }

  onCorsaDowngradeConfirmInputChange(event: CustomEvent<string> | Event): void {
    this.corsaDowngradeConfirmInput.set(extractModusValue(event));
  }

  /**
   * Copy shown in the Fab downgrade confirmation dialog. Bound from the
   * template so we don't push conditional text into the component's HTML.
   */
  corsaDowngradeConfirmLabel(): string {
    const action = this.pendingCorsaDowngrade()?.action;
    if (action === 'reference') return 'Mark as Reference';
    if (action === 'other') return 'Move to Other';
    if (action === 'remove') return 'Remove model';
    return 'Continue';
  }

  /**
   * Kick off a simulated background ingestion for a Fab model. The row stays
   * in the New model section with a progress indicator until the timer
   * completes, at which point the file is classified as `corsa`.
   */
  private startFabIngestionSimulation(projectId: string, file: FSObject): void {
    const fileId = file.id;
    if (!fileId) return;

    if (this.ingestionTimers.has(fileId)) return;

    this.modelIngestionInProgress.update((current) => {
      const next = new Set(current);
      next.add(fileId);
      return next;
    });

    const timer = setTimeout(() => {
      this.ingestionTimers.delete(fileId);
      const stillPending = this.modelIngestionInProgress().has(fileId);
      this.modelIngestionInProgress.update((current) => {
        if (!current.has(fileId)) return current;
        const next = new Set(current);
        next.delete(fileId);
        return next;
      });
      if (!stillPending) return;
      this.modelClassification.classify(projectId, fileId, 'corsa', file.nm, file.vid);
      this.toastService.success(
        `${file.nm || 'Model'} ingested as Fab — bill of materials is ready.`,
      );
    }, ModelPanelContentComponent.INGESTION_SIMULATION_MS);

    this.ingestionTimers.set(fileId, timer);
  }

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
    const existing = this.fileThumbnails().get(fileId);
    const nextThumbnails = withLoadedThumbnail(this.fileThumbnails(), fileId, thumbnailUrl);
    if (nextThumbnails) {
      if (existing && existing.startsWith('blob:') && existing !== thumbnailUrl) {
        URL.revokeObjectURL(existing);
      }
      this.fileThumbnails.set(nextThumbnails);
    }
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
   * Load BOM rows for the Filters tab from BomDataService (Westminster JSON when a model
   * is loaded, otherwise static mock) and sync filter options / 3D visibility.
   */
  async loadBOM(): Promise<void> {
    if (!this.fabricationBomAllowed()) {
      this.bomParts.set([]);
      this.bomLoading.set(false);
      this.bomError.set(null);
      return;
    }
    if (this.bomLoadInFlight) {
      return;
    }
    this.bomLoadInFlight = true;
    this.bomLoading.set(true);
    this.bomError.set(null);

    try {
      const loadedModels = this.viewerModelLoading.getLoadedModels();
      const payload = await firstValueFrom(this.bomDataService.loadBomPayload(loadedModels));

      const defaultFilter: BomQueryFilterPack = {
        searchTerm: '',
        filterCategory: 'all',
        filterWorkPackage: 'all',
        filterSpool: 'all',
        filterStatus: 'all',
        panelFilterAssemblyId: null,
        panelFilterWorkPackageId: null,
      };

      if (payload.workerBacked === true) {
        const result = await this.bomQueryWorker.queryAllFiltered(defaultFilter);
        this.bomParts.set(this.enrichBomParts(mapWestminsterBomItemsToPanelParts(result.data)));
      } else {
        this.bomParts.set(this.enrichBomParts(mapWestminsterBomItemsToPanelParts(payload.items)));
      }

      await this.applyFiltersToViewer(this.filterState());
    } catch (error: unknown) {
      this.bomError.set(resolveErrorMessage(error, 'Failed to load BOM'));
    } finally {
      this.bomLoading.set(false);
      this.bomLoadInFlight = false;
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
