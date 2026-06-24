import { effect, WritableSignal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AssemblyFacade,
  AssemblyPreview,
  DataAccessFacade,
  IFabItem,
  Project as CorsaProject,
  ViewerState,
  ViewerStateMachineService,
} from '@hcworkspace/fabui-design/shared/data-access';
import { ProjectsActions, ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { Project } from '@hcworkspace/shared/platform/projects/model';
import { Actions, ofType } from '@ngrx/effects';
import { combineLatest } from 'rxjs';
import { FSObject } from 'trimble-connect-sdk';
import { ColorByMode } from '../appearance-tab/appearance.models';
import { ModelFilterState } from '../filters-tab/filter.models';
import { ModelPanelBomPart } from './model-panel-content.models';

type ProjectEmitter = { emit: (project: Project) => void };

/**
 * Trimble Connect projects that are linked to a Corsa project. The link is the
 * Corsa project's `trimbleConnect.projectId` matching the TC project `id`.
 */
export function filterTcProjectsLinkedToCorsa(
  tcProjects: readonly Project[],
  corsaProjects: readonly CorsaProject[]
): Project[] {
  const linkedIds = new Set<string>();
  for (const corsa of corsaProjects) {
    const tcId = corsa.trimbleConnect?.projectId;
    if (tcId) {
      linkedIds.add(tcId);
    }
  }
  return tcProjects.filter((project) => linkedIds.has(project.id));
}

interface AssemblySubscriptionContext {
  assemblyFacade: AssemblyFacade;
  allAssemblies: WritableSignal<IFabItem[]>;
  activeAssembly: WritableSignal<IFabItem | null>;
  selectedElementCount: WritableSignal<number>;
  selectedElementIds: WritableSignal<string[]>;
  currentPreview: WritableSignal<AssemblyPreview | null>;
  assemblyName: WritableSignal<string>;
  assemblyLoading: WritableSignal<boolean>;
  previewLoading: WritableSignal<boolean>;
  allWorkPackages: WritableSignal<IFabItem[]>;
  workPackageLoading: WritableSignal<boolean>;
  workPackageError: WritableSignal<string | null>;
  fabricationDataInitialized: WritableSignal<boolean>;
  resetCreateForm: () => void;
  hideCreateForm: () => void;
}

interface ProjectSubscriptionContext {
  projectsFacade: ProjectsFacade;
  dataAccessFacade: DataAccessFacade;
  actions$: Actions;
  tcProjects: WritableSignal<Project[]>;
  corsaProjects: WritableSignal<CorsaProject[]>;
  selectedProject: WritableSignal<Project | null>;
  loadingProjects: WritableSignal<boolean>;
  tcFiles: WritableSignal<FSObject[]>;
  loadingTCFiles: WritableSignal<boolean>;
  projectSelected: ProjectEmitter;
  loadProjectFiles: (projectId: string) => void;
  checkConversionStatusForFiles: (files: FSObject[]) => Promise<void>;
  getFileExtension: (fileName: string) => string;
  loadThumbnail: (fileId: string) => Promise<void>;
}

export interface ModelPanelSubscriptionsContext {
  assemblyFacade: AssemblyFacade;
  projectsFacade: ProjectsFacade;
  dataAccessFacade: DataAccessFacade;
  actions$: Actions;
  allAssemblies: WritableSignal<IFabItem[]>;
  activeAssembly: WritableSignal<IFabItem | null>;
  selectedElementCount: WritableSignal<number>;
  selectedElementIds: WritableSignal<string[]>;
  currentPreview: WritableSignal<AssemblyPreview | null>;
  assemblyName: WritableSignal<string>;
  assemblyLoading: WritableSignal<boolean>;
  previewLoading: WritableSignal<boolean>;
  allWorkPackages: WritableSignal<IFabItem[]>;
  workPackageLoading: WritableSignal<boolean>;
  workPackageError: WritableSignal<string | null>;
  fabricationDataInitialized: WritableSignal<boolean>;
  showCreateForm: WritableSignal<boolean>;
  tcProjects: WritableSignal<Project[]>;
  corsaProjects: WritableSignal<CorsaProject[]>;
  selectedProject: WritableSignal<Project | null>;
  loadingProjects: WritableSignal<boolean>;
  tcFiles: WritableSignal<FSObject[]>;
  loadingTCFiles: WritableSignal<boolean>;
  projectSelected: ProjectEmitter;
  resetCreateForm: () => void;
  loadProjectFiles: (projectId: string) => void;
  checkConversionStatusForFiles: (files: FSObject[]) => Promise<void>;
  getFileExtension: (fileName: string) => string;
  loadThumbnail: (fileId: string) => Promise<void>;
}

interface EffectContext {
  filterStateInput: () => ModelFilterState;
  setFilterState: (state: ModelFilterState) => void;
  assemblyShowCreateFormInput: () => boolean;
  assemblyBatchModeEnabledInput: () => boolean;
  setAssemblyShowCreateForm: (show: boolean) => void;
  setAssemblyBatchModeEnabled: (enabled: boolean) => void;
  activeFilterCount: () => number;
  emitActiveFilterCount: (count: number) => void;
  colorByMode: () => ColorByMode;
  setColorByMode: (mode: ColorByMode) => void;
  emitColorByMode: (mode: ColorByMode) => void;
  activeView: () => 'models' | 'assemblies' | 'workPackages' | 'filters' | 'bom' | 'appearance';
  viewerStateMachine: ViewerStateMachineService;
  applyCurrentVisualRules: () => void;
  allAssemblies: () => IFabItem[];
  allWorkPackages: () => IFabItem[];
  bomParts: () => ModelPanelBomPart[];
  bomLoading: () => boolean;
  loadBOM: () => Promise<void>;
  selectedElementCount: () => number;
  generatePreview: () => void;
}

export function wireModelPanelEffects(context: EffectContext): void {
  let filterStateInitialized = false;
  let assemblyStateInitialized = false;

  effect(() => {
    const inputState = context.filterStateInput();
    if (!filterStateInitialized && inputState) {
      filterStateInitialized = true;
      context.setFilterState(inputState);
    }
  });

  effect(() => {
    const showForm = context.assemblyShowCreateFormInput();
    const batchMode = context.assemblyBatchModeEnabledInput();
    if (!assemblyStateInitialized) {
      assemblyStateInitialized = true;
      context.setAssemblyShowCreateForm(showForm);
      context.setAssemblyBatchModeEnabled(batchMode);
    }
  });

  effect(() => {
    context.emitActiveFilterCount(context.activeFilterCount());
  });

  effect(() => {
    context.emitColorByMode(context.colorByMode());
  });

  effect(() => {
    const view = context.activeView();
    const sm = context.viewerStateMachine;
    const current = sm.currentState();

    if (!sm.isCreationMode()) {
      const isWpSubState =
        current === ViewerState.WorkPackageMode ||
        current === ViewerState.WorkPackageFocus ||
        current === ViewerState.WorkPackageCreation;
      const isAsmSubState =
        current === ViewerState.AssemblyMode ||
        current === ViewerState.AssemblyFocus ||
        current === ViewerState.AssemblyCreation;

      if (view === 'assemblies' && !isAsmSubState) {
        sm.enterAssemblyMode();
        context.applyCurrentVisualRules();
      } else if (view === 'workPackages' && !isWpSubState) {
        sm.enterWorkPackageMode();
        context.applyCurrentVisualRules();
      } else if (
        view !== 'assemblies' &&
        view !== 'workPackages' &&
        (isAsmSubState || isWpSubState)
      ) {
        if (isAsmSubState) sm.exitAssemblyMode();
        else sm.exitWorkPackageMode();
        context.setColorByMode('default');
        context.applyCurrentVisualRules();
      }
    }

    // Load filter BOM when opening Filters tab (see also model-panel-content auto-load when a model is ready).
    if (view === 'filters' && context.bomParts().length === 0 && !context.bomLoading()) {
      setTimeout(() => {
        if (context.activeView() === 'filters' && context.bomParts().length === 0) {
          void context.loadBOM();
        }
      }, 0);
    }

    if (view === 'assemblies' && context.selectedElementCount() > 0) {
      context.generatePreview();
    }
  });

  // Re-apply colorization when assembly/WP data arrives while already in the corresponding mode.
  // This handles the case where the user opens the assemblies/WP tab before data has loaded.
  effect(() => {
    const assemblies = context.allAssemblies();
    const workPackages = context.allWorkPackages();
    const sm = context.viewerStateMachine;
    const current = sm.currentState();

    if (sm.isCreationMode()) return;

    const dataRelevant =
      (current === ViewerState.AssemblyMode && assemblies.length > 0) ||
      (current === ViewerState.WorkPackageMode && workPackages.length > 0);

    if (dataRelevant) {
      context.applyCurrentVisualRules();
    }
  });
}

export function wireAssemblyFacadeSubscriptions(context: AssemblySubscriptionContext): void {
  context.assemblyFacade.allAssemblies$.pipe(takeUntilDestroyed()).subscribe((assemblies) => {
    context.allAssemblies.set(assemblies);
  });

  context.assemblyFacade.activeAssembly$
    .pipe(takeUntilDestroyed())
    .subscribe((assembly) => context.activeAssembly.set(assembly));

  context.assemblyFacade.selectedElementCount$
    .pipe(takeUntilDestroyed())
    .subscribe((count) => context.selectedElementCount.set(count));

  context.assemblyFacade.selectedElementIds$.pipe(takeUntilDestroyed()).subscribe((ids) => {
    context.selectedElementIds.set(ids);
  });

  context.assemblyFacade.currentPreview$.pipe(takeUntilDestroyed()).subscribe((preview) => {
    context.currentPreview.set(preview);
    if (preview?.suggestedName) {
      context.assemblyName.set(preview.suggestedName);
    }
  });

  context.assemblyFacade.loading$
    .pipe(takeUntilDestroyed())
    .subscribe((loading) => context.assemblyLoading.set(loading));

  context.assemblyFacade.previewLoading$
    .pipe(takeUntilDestroyed())
    .subscribe((loading) => context.previewLoading.set(loading));

  context.assemblyFacade.allWorkPackages$
    .pipe(takeUntilDestroyed())
    .subscribe((workPackages) => context.allWorkPackages.set(workPackages));

  context.assemblyFacade.workPackageLoading$
    .pipe(takeUntilDestroyed())
    .subscribe((loading) => context.workPackageLoading.set(loading));

  context.assemblyFacade.workPackageError$
    .pipe(takeUntilDestroyed())
    .subscribe((error) => context.workPackageError.set(error));

  context.assemblyFacade.fabricationDataInitialized$
    .pipe(takeUntilDestroyed())
    .subscribe((init) => context.fabricationDataInitialized.set(init));

  context.assemblyFacade.createAssemblySuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
    context.resetCreateForm();
    context.hideCreateForm();
  });
}

export function wireProjectAndFileSubscriptions(context: ProjectSubscriptionContext): void {
  // The selector only lists TC projects that are linked to a Corsa project, so we also need
  // the Corsa project list (matched via Corsa `trimbleConnect.projectId`). Load it lazily the
  // first time the store is empty; if we arrived with it already populated (e.g. from Home),
  // we reuse it without an extra fetch.
  let corsaRequested = false;

  combineLatest([
    context.projectsFacade.allUserProjects$,
    context.projectsFacade.selectedProject$,
    context.dataAccessFacade.projects$,
    context.dataAccessFacade.loading$,
  ])
    .pipe(takeUntilDestroyed())
    .subscribe(([projects, storedProject, corsaProjects, corsaLoading]) => {
      context.tcProjects.set(projects);
      const corsa = corsaProjects ?? [];
      context.corsaProjects.set(corsa);

      if (!corsaRequested && corsa.length === 0 && !corsaLoading) {
        corsaRequested = true;
        context.dataAccessFacade.getProjects();
        context.loadingProjects.set(true);
        return;
      }

      context.loadingProjects.set(corsaLoading);

      const linkedProjects = filterTcProjectsLinkedToCorsa(projects, corsa);

      if (storedProject && storedProject.id) {
        const fullProject = projects.find((project) => project.id === storedProject.id) || storedProject;
        if (!context.selectedProject() || context.selectedProject()?.id !== fullProject.id) {
          context.selectedProject.set(fullProject);
          if (context.tcFiles().length === 0 && !context.loadingTCFiles()) {
            context.loadProjectFiles(fullProject.id);
          }
        }
      } else if (!context.selectedProject() && !corsaLoading && linkedProjects.length > 0) {
        const [firstLinked] = linkedProjects;
        context.selectedProject.set(firstLinked);
        context.projectSelected.emit(firstLinked);
        context.loadProjectFiles(firstLinked.id);
      }
    });

  context.actions$.pipe(ofType(ProjectsActions.loadProjectsFailure), takeUntilDestroyed()).subscribe(() => {
    context.loadingProjects.set(false);
  });

  setTimeout(() => {
    if (context.tcProjects().length === 0) {
      context.projectsFacade.loadCustomerProjects();
    }
  }, 0);

  context.projectsFacade.filesAndFolders$.pipe(takeUntilDestroyed()).subscribe(async (files) => {
    context.tcFiles.set(files || []);
    context.loadingTCFiles.set(false);

    if (files && files.length > 0) {
      await context.checkConversionStatusForFiles(files);

      const modelFiles = files.filter((file) => {
        const ext = context.getFileExtension(file.nm || '');
        return ['trb', 'ifc', 'rvt'].includes(ext) && file.tp?.toLowerCase() === 'file';
      });

      modelFiles.forEach((file) => {
        void context.loadThumbnail(file.id);
      });
    }
  });

  context.actions$.pipe(ofType(ProjectsActions.getFilesAndFoldersFailure), takeUntilDestroyed()).subscribe(() => {
    context.loadingTCFiles.set(false);
  });
}

export function wireModelPanelSubscriptions(context: ModelPanelSubscriptionsContext): void {
  wireAssemblyFacadeSubscriptions({
    assemblyFacade: context.assemblyFacade,
    allAssemblies: context.allAssemblies,
    activeAssembly: context.activeAssembly,
    selectedElementCount: context.selectedElementCount,
    selectedElementIds: context.selectedElementIds,
    currentPreview: context.currentPreview,
    assemblyName: context.assemblyName,
    assemblyLoading: context.assemblyLoading,
    previewLoading: context.previewLoading,
    allWorkPackages: context.allWorkPackages,
    workPackageLoading: context.workPackageLoading,
    workPackageError: context.workPackageError,
    fabricationDataInitialized: context.fabricationDataInitialized,
    resetCreateForm: () => context.resetCreateForm(),
    hideCreateForm: () => context.showCreateForm.set(false),
  });

  wireProjectAndFileSubscriptions({
    projectsFacade: context.projectsFacade,
    dataAccessFacade: context.dataAccessFacade,
    actions$: context.actions$,
    tcProjects: context.tcProjects,
    corsaProjects: context.corsaProjects,
    selectedProject: context.selectedProject,
    loadingProjects: context.loadingProjects,
    tcFiles: context.tcFiles,
    loadingTCFiles: context.loadingTCFiles,
    projectSelected: context.projectSelected,
    loadProjectFiles: (projectId) => context.loadProjectFiles(projectId),
    checkConversionStatusForFiles: (files) => context.checkConversionStatusForFiles(files),
    getFileExtension: (fileName) => context.getFileExtension(fileName),
    loadThumbnail: (fileId) => context.loadThumbnail(fileId),
  });
}
