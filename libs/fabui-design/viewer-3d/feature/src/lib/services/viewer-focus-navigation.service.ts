import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  FocusNavigationContextService,
  FocusNavigationContext,
  IFabItem,
  AssemblyFacade,
  NavigationOriginService,
  ViewerIntegrationService,
  ViewerStateMachineService,
  ModelClassificationService,
} from '@hcworkspace/fabui-design/shared/data-access';
import { Store } from '@ngrx/store';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { FederatedViewerPortService } from './federated-viewer-port.service';

export interface LoadedModelInfo {
  modelId: string;
  modelName: string;
}

@Injectable({ providedIn: 'root' })
export class ViewerFocusNavigationService {
  private readonly router = inject(Router);
  private readonly focusNavigationContext = inject(FocusNavigationContextService);
  private readonly assemblyFacade = inject(AssemblyFacade);
  private readonly toastService = inject(MepToastService);
  private readonly ngrxStore = inject(Store);
  private readonly viewerStateMachine = inject(ViewerStateMachineService);
  private readonly viewerIntegration = inject(ViewerIntegrationService);
  private readonly navigationOrigin = inject(NavigationOriginService);
  private readonly modelClassification = inject(ModelClassificationService);
  private readonly federatedViewerPort = inject(FederatedViewerPortService);

  private pendingFocusContext: FocusNavigationContext | null = null;
  private savedReturnModels: LoadedModelInfo[] = [];

  private collectLoadedModelsFn: () => LoadedModelInfo[] = () => [];
  private getModelPanel: () => {
    activeView: { set: (v: string) => void };
    open: () => void;
    selectedProject: () => { id: string } | null;
  } | null = () => null;
  private loadProjectsFn: () => void = () => {};

  setCollectLoadedModels(fn: () => LoadedModelInfo[]): void {
    this.collectLoadedModelsFn = fn;
  }

  setModelPanel(
    getter: () => {
      activeView: { set: (v: string) => void };
      open: () => void;
      selectedProject: () => { id: string } | null;
    } | null
  ): void {
    this.getModelPanel = getter;
  }

  setLoadProjects(fn: () => void): void {
    this.loadProjectsFn = fn;
  }

  /** Focus "back" should return to the viewer with the same query params (e.g. projectId). */
  private captureViewerAsFocusBackTarget(): void {
    const qp = this.router.parseUrl(this.router.url).queryParams;
    this.savedReturnModels = this.collectLoadedModelsFn();
    this.navigationOrigin.setFocusReturnTarget(['/viewer-3d'], { ...qp, restoreFromFocus: 'true' });
  }

  /**
   * Retrieve and clear the models that were loaded before navigating to the focus page.
   * Called by the main 3D viewer on return to auto-reload those models.
   */
  getAndClearReturnModels(): LoadedModelInfo[] {
    const models = this.savedReturnModels;
    this.savedReturnModels = [];
    return models;
  }

  hasPendingFocusContext(): boolean {
    return this.pendingFocusContext !== null;
  }

  /**
   * Phase 1 of "Open in Focus" flow (called on the Focus page instance).
   */
  async initFromFocusContext(
    viewerReadyPromise: Promise<void>,
    onModelVisibilityChanged: (event: { modelId: string; visible: boolean; fileName?: string }) => Promise<void>
  ): Promise<void> {
    const ctx = this.focusNavigationContext.getAndClear();
    if (!ctx) return;

    await this.runFocusContextPhaseOne(ctx, viewerReadyPromise, onModelVisibilityChanged);
  }

  /**
   * Same loading phase as {@link initFromFocusContext}, but with an explicit context (WP list → main viewer).
   */
  async initEmbeddedWorkPackageFocus(
    ctx: FocusNavigationContext,
    viewerReadyPromise: Promise<void>,
    onModelVisibilityChanged: (event: { modelId: string; visible: boolean; fileName?: string }) => Promise<void>
  ): Promise<void> {
    await this.runFocusContextPhaseOne(ctx, viewerReadyPromise, onModelVisibilityChanged);
  }

  private async runFocusContextPhaseOne(
    ctx: FocusNavigationContext,
    viewerReadyPromise: Promise<void>,
    onModelVisibilityChanged: (event: { modelId: string; visible: boolean; fileName?: string }) => Promise<void>
  ): Promise<void> {
    this.pendingFocusContext = ctx;

    const label =
      ctx.focusType === 'workPackage' ? `work package "${ctx.workPackageName}"` : `assembly "${ctx.assemblyName}"`;
    this.toastService.info(`Loading model(s) for ${label}...`);

    const panel = this.getModelPanel();
    if (panel) {
      panel.activeView.set(ctx.focusType === 'workPackage' ? 'workPackages' : 'assemblies');
      panel.open();
    }

    this.ngrxStore.dispatch(ProjectsActions.selectProject(ctx.trimbleConnectProjectId));
    this.loadProjectsFn();

    // Race the viewer-ready signal against a 35s safety timeout so we never
    // hang silently if the viewer bundle fails to expose its API in time.
    const viewerReadyWithTimeout = Promise.race([
      viewerReadyPromise,
      new Promise<void>((_, reject) =>
        setTimeout(
          () =>
            reject(
              new Error(
                'Viewer did not become ready within 35s — the 3D viewer web component may not have loaded correctly.'
              )
            ),
          35_000
        )
      ),
    ]);

    try {
      await viewerReadyWithTimeout;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Viewer failed to initialize.';
      this.toastService.error(`Cannot load model: ${msg}`);
      return;
    }

    // Ensure the remote viewer has project context before loading models.
    // On the focus page the model panel's selectedProject signal may not have
    // synced yet, so setViewerModelVisibility's guard (`if (tcProjectId)`) can
    // skip `ensureInitialized`. Calling it here guarantees the remote receives
    // `initialize` before any `loadModel` command.
    this.federatedViewerPort.ensureInitialized({
      projectId: ctx.trimbleConnectProjectId,
      accountId: '',
      region: 'us',
    });

    const loadChain = ctx.models.reduce(
      (chain, model) =>
        chain.then(() =>
          onModelVisibilityChanged({
            modelId: model.modelId,
            visible: true,
            fileName: model.modelName,
          }).catch(() => {
            this.toastService.warning(`Failed to load model "${model.modelName}" while opening focus context.`);
          })
        ),
      Promise.resolve() as Promise<void | undefined>
    );

    await loadChain;
  }

  /**
   * Phase 2 of "Open in Focus" flow: called after assemblies are loaded.
   */
  async finishFocusFlow(): Promise<void> {
    const ctx = this.pendingFocusContext;
    if (!ctx) return;
    this.pendingFocusContext = null;

    const assemblies = await firstValueFrom(this.assemblyFacade.allAssemblies$);
    const workPackages = await firstValueFrom(this.assemblyFacade.allWorkPackages$);

    const useSoftFocus = ctx.focusType === 'workPackage' && ctx.softFocusStyle === true;
    this.viewerStateMachine.softFocusMode.set(useSoftFocus);

    if (ctx.focusType === 'workPackage' && (ctx.workPackageId || ctx.workPackageName)) {
      let fabWp = ctx.workPackageId ? workPackages.find((w) => w.id === ctx.workPackageId) : undefined;
      if (!fabWp && ctx.workPackageName) {
        const needle = ctx.workPackageName.trim().toLowerCase();
        fabWp = workPackages.find((w) => (w.name || '').trim().toLowerCase() === needle);
      }
      const focusWpId = fabWp?.id ?? ctx.workPackageId;
      const focusWpName = fabWp?.name ?? ctx.workPackageName ?? ctx.workPackageId;
      if (focusWpId) {
        this.viewerStateMachine.focusWorkPackage(focusWpId, focusWpName);
        await this.viewerStateMachine.applyVisualRules(this.viewerIntegration, assemblies, workPackages, {
          autoZoomDelayMs: 450,
        });
        await this.ensureFocusedElementsVisible(assemblies, workPackages);
        if (fabWp) {
          this.toastService.success(`Focused on work package "${fabWp.name ?? ctx.workPackageName}"`);
        } else {
          this.toastService.success(`Focused on work package "${focusWpName}"`);
        }
      } else {
        this.toastService.warning(
          `Work package "${ctx.workPackageName ?? ctx.workPackageId}" was not found in the loaded model metadata.`
        );
      }
    } else if (ctx.assemblyId) {
      this.viewerStateMachine.softFocusMode.set(false);
      const target = assemblies.find((a) => a.id === ctx.assemblyId);
      if (target) {
        this.viewerStateMachine.focusAssembly(ctx.assemblyId!, ctx.assemblyName);
        await this.viewerStateMachine.applyVisualRules(this.viewerIntegration, assemblies, workPackages, {
          autoZoomDelayMs: 450,
        });
        await this.ensureFocusedElementsVisible(assemblies, workPackages);
        this.toastService.success(`Focused on assembly "${ctx.assemblyName}"`);
      } else {
        this.toastService.warning(
          `Assembly "${ctx.assemblyName}" not found after loading. It may need to be created on this model.`
        );
      }
    }
  }

  /**
   * After applyVisualRules hides non-focused elements, explicitly show the
   * focused elements. The remote viewer's WebGL engine may need a frame
   * boundary between the hide and show operations; the 450ms autoZoomDelay
   * in applyVisualRules provides that gap.
   */
  private async ensureFocusedElementsVisible(assemblies: IFabItem[], workPackages: IFabItem[]): Promise<void> {
    const focusedIds = this.viewerStateMachine.getFocusedElementIds(assemblies, workPackages);
    if (!focusedIds || focusedIds.length === 0) return;
    const resolved = this.viewerIntegration.resolveToViewerIds(focusedIds);
    if (resolved.length > 0) {
      await this.viewerIntegration.unhideElements(resolved);
    }
  }

  /**
   * Handle the "Open in Focus" button click from an assembly list item.
   */
  async onOpenInFocusPage(item: IFabItem): Promise<void> {
    if (item.fabItemType === 'wp') {
      await this.openWpInFocusPage(item);
    } else {
      this.openAssemblyInFocusPage(item);
    }
  }

  openAssemblyInFocusPage(assembly: IFabItem): void {
    const project = this.getModelPanel()?.selectedProject?.();
    if (!project?.id) {
      this.toastService.warning('No project selected. Cannot open Focus page.');
      return;
    }

    const models = this.collectNonReferenceModels();
    if (models.length === 0) {
      this.toastService.warning('No models loaded. Load a model before opening Focus.');
      return;
    }

    const ctx: FocusNavigationContext = {
      focusType: 'assembly',
      trimbleConnectProjectId: project.id,
      projectName: 'name' in project ? (project as { name?: string }).name : undefined,
      models,
      bomScheduleModels: this.collectLoadedModelsFn(),
      assemblyId: assembly.id,
      assemblyName: assembly.name,
      assemblyItemIds: assembly.itemIds ?? [],
      assemblyColor: assembly.assemblyColor,
      assemblyPartCount: assembly.itemIds?.length ?? 0,
      assemblyStatus: assembly.fabDataAssembly?.assemblyStatus,
      workPackageId: assembly.workPackageId,
      workPackageName: assembly.workPackageId ? assembly.name : undefined,
    };

    this.focusNavigationContext.setContext(ctx);
    this.captureViewerAsFocusBackTarget();
    this.router.navigate(['/focus'], { queryParams: { focusContext: 'true' } });
  }

  async openWpInFocusPage(wp: IFabItem): Promise<void> {
    const project = this.getModelPanel()?.selectedProject?.();
    if (!project?.id) {
      this.toastService.warning('No project selected. Cannot open Focus page.');
      return;
    }

    const models = this.collectNonReferenceModels();
    if (models.length === 0) {
      this.toastService.warning('No models loaded. Load a model before opening Focus.');
      return;
    }

    const allAssemblies = await firstValueFrom(this.assemblyFacade.allAssemblies$);
    const wpAssemblies = allAssemblies
      .filter((a) => a.workPackageId === wp.id)
      .map((a) => ({
        id: a.id,
        name: a.name,
        itemIds: a.itemIds ?? [],
        color: a.assemblyColor ?? '#6a6e79',
        partCount: a.itemIds?.length ?? 0,
        status: a.fabDataAssembly?.assemblyStatus,
      }));

    const loosePartIds: string[] = [];
    if (wp.children) {
      const collectLoose = (looseContainer: IFabItem | undefined): void => {
        if (!looseContainer?.children) return;
        for (const loose of looseContainer.children) {
          if (loose.itemIds) loosePartIds.push(...loose.itemIds);
        }
      };
      for (const ch of wp.children) {
        if (ch.fabItemType === 'loose') {
          collectLoose(ch);
        } else if (ch.fabItemType === 'group') {
          collectLoose(ch.children?.find((c) => c.fabItemType === 'loose'));
        }
      }
    }

    const ctx: FocusNavigationContext = {
      focusType: 'workPackage',
      trimbleConnectProjectId: project.id,
      projectName: 'name' in project ? (project as { name?: string }).name : undefined,
      models,
      bomScheduleModels: this.collectLoadedModelsFn(),
      workPackageId: wp.id,
      workPackageName: wp.name,
      workPackageAssemblies: wpAssemblies,
      workPackageLoosePartIds: loosePartIds,
    };

    this.focusNavigationContext.setContext(ctx);
    this.captureViewerAsFocusBackTarget();
    this.router.navigate(['/focus'], { queryParams: { focusContext: 'true' } });
  }

  collectLoadedModels(): LoadedModelInfo[] {
    return this.collectLoadedModelsFn();
  }

  /** Loaded models excluding reference overlays — used for Focus page context. */
  private collectNonReferenceModels(): LoadedModelInfo[] {
    const projectId = this.getModelPanel()?.selectedProject?.()?.id ?? null;
    return this.collectLoadedModelsFn().filter((model) => {
      const t = this.modelClassification.getViewerClassification(projectId, model.modelId, model.modelName);
      return t !== 'reference';
    });
  }
}
