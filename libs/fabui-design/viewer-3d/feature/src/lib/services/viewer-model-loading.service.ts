import { Injectable, signal, inject, WritableSignal, isDevMode } from '@angular/core';
import { firstValueFrom, of } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';
import {
  FabUi3DViewerService,
  AssemblyFacade,
  ViewerIntegrationService,
  ConnectedElementSelectionService,
  IFabItem,
  DomainType,
  getNextAssemblyColor,
  ModelCacheService,
  FocusNavigationContextService,
} from '@hcworkspace/fabui-design/shared/data-access';
import { VIEWER_TIMING } from '@hcworkspace/fabui-design/shared/util';

export interface LoadedModelInfo {
  modelId: string;
  modelName: string;
  /** Panel classification when known (used for BOM / analytics). */
  classification?: 'corsa' | 'reference' | 'other';
}

interface ViewerModelDescriptor {
  modelId?: string;
  root?: {
    children?: unknown[];
  };
}

interface ViewerInstanceLike {
  getModels?: () => ViewerModelDescriptor[];
}

interface ConnectivityEntityDataLike {
  entityId: number;
  properties: unknown[];
  bounds: { min: { x: number; y: number; z: number }; max: { x: number; y: number; z: number } } | null;
}

interface ConnectivityIndexRequester {
  requestConnectivityIndex: () => Promise<{ entities: ConnectivityEntityDataLike[] }>;
}

@Injectable({ providedIn: 'root' })
export class ViewerModelLoadingService {
  private readonly fabUi3DViewerService = inject(FabUi3DViewerService);
  private readonly modelCache = inject(ModelCacheService);
  private readonly assemblyFacade = inject(AssemblyFacade);
  private readonly connectedElementSelection = inject(ConnectedElementSelectionService);
  private readonly focusNavContext = inject(FocusNavigationContextService);

  readonly hasLoadedModel = signal<boolean>(false);
  readonly isModelLoading = signal<boolean>(false);
  readonly loadingModelName = signal<string>('');
  readonly downloadProgress = signal<number>(0);

  readonly loadedTCModels = new Map<string, { url: string; fileId: string; fileName: string }>();
  readonly iframeLoadedModels = new Set<string>();
  private modelLoadChain: Promise<void> = Promise.resolve();
  private indexedEntityIds = new Set<number>();
  private nonSelectableModelIds = new Set<string>();
  /** Entity IDs tracked per model — populated during connectivity index scans. */
  private perModelEntityIds = new Map<string, number[]>();

  /**
   * Models currently in-flight (loading). Guards against duplicate
   * loadModel calls that would flood the main thread with redundant work.
   */
  private pendingModelLoads = new Set<string>();

  private onAssembliesReadyCallback: (() => void) | null = null;
  private onFinishFocusFlow: (() => void | Promise<void>) | null = null;
  private hasPendingFocusContextFn: () => boolean = () => false;

  private _viewerInstance: ViewerInstanceLike | null = null;
  private _fabViewerIframe: ConnectivityIndexRequester | null = null;

  setViewerInstance(instance: ViewerInstanceLike | null): void {
    this._viewerInstance = instance;
  }

  setFabViewerIframe(iframe: ConnectivityIndexRequester | null): void {
    this._fabViewerIframe = iframe;
  }

  setAssembliesReadyCallback(cb: () => void): void {
    this.onAssembliesReadyCallback = cb;
  }

  setFinishFocusFlow(fn: () => void | Promise<void>): void {
    this.onFinishFocusFlow = fn;
  }

  setHasPendingFocusContext(fn: () => boolean): void {
    this.hasPendingFocusContextFn = fn;
  }

  private focusTrimbleConnectProjectId(): string | undefined {
    return this.focusNavContext.peek()?.trimbleConnectProjectId;
  }

  private mergeRegistrySeedForLoadedModel(modelId: string, fileName?: string): void {
    this.assemblyFacade.mergeRegistrySeedForModel(modelId, fileName, this.focusTrimbleConnectProjectId());
  }

  /**
   * Attempt to claim the load slot for `modelId`.
   * @returns `true` if the caller should proceed with loading,
   *          `false` if the model is already loading or loaded (skip).
   */
  tryStartModelLoad(modelId: string): boolean {
    if (this.pendingModelLoads.has(modelId)) {
      if (isDevMode()) {
        // eslint-disable-next-line no-console -- duplicate load diagnostics
        console.warn(`[ViewerModelLoading] Skipping duplicate load for "${modelId}" (already in progress)`);
      }
      return false;
    }
    if (this.iframeLoadedModels.has(modelId) || this.loadedTCModels.has(modelId)) {
      if (isDevMode()) {
        // eslint-disable-next-line no-console -- duplicate load diagnostics
        console.warn(`[ViewerModelLoading] Skipping duplicate load for "${modelId}" (already loaded)`);
      }
      return false;
    }
    this.pendingModelLoads.add(modelId);
    return true;
  }

  /** Clear the in-flight flag after a model finishes loading or errors out. */
  finishModelLoad(modelId: string): void {
    this.pendingModelLoads.delete(modelId);
  }

  getLoadedModels(): LoadedModelInfo[] {
    const models: LoadedModelInfo[] = [];
    for (const [modelId, info] of this.loadedTCModels) {
      models.push({ modelId, modelName: info.fileName });
    }
    // Iframe viewer loads never hit `loadedTCModels`; BOM still needs modelId for full-asset heuristics.
    for (const modelId of this.iframeLoadedModels) {
      if (!this.loadedTCModels.has(modelId)) {
        models.push({ modelId, modelName: modelId });
      }
    }
    return models;
  }

  getIndexedEntityIds(): Set<number> {
    return this.indexedEntityIds;
  }

  getModelLoadChain(): Promise<void> {
    return this.modelLoadChain;
  }

  setModelLoadChain(chain: Promise<void>): void {
    this.modelLoadChain = chain;
  }

  getNonSelectableModelIds(): Set<string> {
    return this.nonSelectableModelIds;
  }

  /** Entity IDs discovered during connectivity index scans, grouped by model. */
  getEntityIdsForModel(modelId: string): number[] {
    return this.perModelEntityIds.get(modelId) ?? [];
  }

  /** Mark a loaded model as non-selectable (reference overlay) and sync integration. */
  addNonSelectableModel(modelId: string, viewerIntegration: ViewerIntegrationService): void {
    this.nonSelectableModelIds.add(modelId);
    viewerIntegration.setNonSelectableModels(new Set(this.nonSelectableModelIds));
  }

  removeNonSelectableModel(modelId: string, viewerIntegration: ViewerIntegrationService): void {
    this.nonSelectableModelIds.delete(modelId);
    viewerIntegration.setNonSelectableModels(new Set(this.nonSelectableModelIds));
  }

  /**
   * Fetch model with progress tracking using XMLHttpRequest
   */
  fetchModelWithProgress(url: string): Promise<ArrayBuffer> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', url, true);
      xhr.responseType = 'arraybuffer';

      xhr.onprogress = (event) => {
        if (event.lengthComputable) {
          const percentComplete = Math.round((event.loaded / event.total) * 100);
          this.downloadProgress.set(percentComplete);
        } else {
          const estimatedTotal = 50 * 1024 * 1024;
          const percentComplete = Math.min(Math.round((event.loaded / estimatedTotal) * 100), 95);
          this.downloadProgress.set(percentComplete);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          this.downloadProgress.set(100);
          resolve(xhr.response as ArrayBuffer);
        } else {
          reject(new Error(`Failed to fetch model: ${xhr.status} ${xhr.statusText}`));
        }
      };

      xhr.onerror = () => reject(new Error('Network error while fetching model'));

      xhr.send();
    });
  }

  /**
   * Wait for the TrimbimWorker to finish processing geometry
   */
  async waitForGeometryStabilization(): Promise<void> {
    const viewer = this._viewerInstance;
    if (!viewer) return;

    const maxWaitMs = VIEWER_TIMING.geometryStabilizationMaxWaitMs;
    const pollIntervalMs = VIEWER_TIMING.geometryStabilizationPollMs;
    let elapsed = 0;
    let lastChildrenCount = -1;
    let stableCount = 0;
    const stableThreshold = VIEWER_TIMING.geometryStabilizationStableReadings;

    while (elapsed < maxWaitMs) {
      await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
      elapsed += pollIntervalMs;

      try {
        const models = viewer.getModels?.() || [];
        const nonMarkup = models.filter((m) => m.modelId !== 'markup');
        const totalChildren = nonMarkup.reduce((acc: number, m) => acc + (m.root?.children?.length ?? 0), 0);

        if (totalChildren === lastChildrenCount) {
          stableCount++;
          if (stableCount >= stableThreshold) {
            return;
          }
        } else {
          stableCount = 0;
          lastChildrenCount = totalChildren;
        }
      } catch {
        // Ignore polling errors
      }
    }
  }

  /**
   * Request entity data from the iframe, build spool index, then load assemblies.
   */
  async requestSpoolIndexAndLoadAssemblies(modelId: string, fileName?: string): Promise<void> {
    if (this.hasPendingFocusContextFn()) {
      // On a clean start the NgRx store is empty; load WP/assembly data first so
      // finishFocusFlow can resolve the focused WP from the store.
      this.assemblyFacade.loadAssemblyData(modelId);
      this.assemblyFacade.loadWorkPackageData(modelId);
      await firstValueFrom(
        this.assemblyFacade.workPackageLoadComplete$().pipe(
          timeout(4000),
          catchError(() => of(undefined)),
        )
      );
      this.mergeRegistrySeedForLoadedModel(modelId, fileName);
      await this.onFinishFocusFlow?.();
      return;
    }

    let builtFromSpools = false;

    try {
      const iframe = this._fabViewerIframe;
      if (iframe) {
        const result = await iframe.requestConnectivityIndex();

        if (result.entities.length > 0) {
          const newEntities = result.entities.filter((e) => !this.indexedEntityIds.has(e.entityId));

          if (newEntities.length > 0) {
            this.connectedElementSelection.buildSpoolIndexFromRawData(modelId, newEntities);
            const newIds: number[] = [];
            for (const e of newEntities) {
              this.indexedEntityIds.add(e.entityId);
              newIds.push(e.entityId);
            }
            this.perModelEntityIds.set(modelId, newIds);

            // Auto-detection of assemblies from model spool tags is disabled.
            // Assemblies are sourced from the seed registry or created manually.
          }
        }
      }
    } catch {
      // silently ignored
    }

    this.assemblyFacade.loadAssemblyData(modelId);
    this.assemblyFacade.loadWorkPackageData(modelId);

    // Wait for the WP load effect to finish before merging the seed —
    // loadWorkPackageDataSuccess replaces WPs for this modelId, so seed
    // data must be applied after to avoid being overwritten.
    await firstValueFrom(
      this.assemblyFacade.workPackageLoadComplete$().pipe(
        timeout(4000),
        catchError(() => of(undefined)),
      )
    );
    this.mergeRegistrySeedForLoadedModel(modelId, fileName);
    this.onAssembliesReadyCallback?.();
    await this.onFinishFocusFlow?.();
  }

  buildAssembliesFromSpoolCache(modelId: string): IFabItem[] {
    const detectedSpools = this.connectedElementSelection.getDetectedSpools();
    const assemblies: IFabItem[] = [];
    const usedColors: string[] = [];
    const viewerModelId = modelId.endsWith('.trb') ? modelId : modelId + '.trb';

    for (const [spoolTag, entityIds] of detectedSpools) {
      const entitiesWithGeometry = entityIds.filter((eid) => this.connectedElementSelection.entityHasGeometry(eid));
      if (entitiesWithGeometry.length === 0) {
        continue;
      }

      const itemIds = entitiesWithGeometry.map((eid) => `${viewerModelId}-${eid}`);
      const domain = this.inferDomainFromEntities(entitiesWithGeometry);
      const color = getNextAssemblyColor(usedColors);
      usedColors.push(color);

      assemblies.push({
        fabItemType: 'assembly',
        id: `${modelId}::drawing-spool:${spoolTag}`,
        name: spoolTag,
        domain,
        itemIds,
        assemblyColor: color,
        fabDataAssembly: { ready: false, assemblyStatus: undefined },
        modelInfo: { modelId, versionId: '', name: modelId, isLoaded: true },
      });
    }

    return assemblies;
  }

  async buildSpoolIndexAndLoadAssembliesForModel(modelId: string, viewerModelId: string, fileName?: string): Promise<void> {
    if (this.hasPendingFocusContextFn()) {
      // On a clean start the NgRx store is empty; load WP/assembly data first so
      // finishFocusFlow can resolve the focused WP from the store.
      this.assemblyFacade.loadAssemblyData(modelId);
      this.assemblyFacade.loadWorkPackageData(modelId);
      await firstValueFrom(
        this.assemblyFacade.workPackageLoadComplete$().pipe(
          timeout(4000),
          catchError(() => of(undefined)),
        )
      );
      this.mergeRegistrySeedForLoadedModel(modelId, fileName);
      await this.onFinishFocusFlow?.();
      return;
    }

    try {
      const viewer = this._viewerInstance;
      if (!viewer) {
        this.assemblyFacade.loadAssemblyData(modelId);
        this.assemblyFacade.loadWorkPackageData(modelId);
        await firstValueFrom(this.assemblyFacade.workPackageLoadComplete$().pipe(timeout(4000), catchError(() => of(undefined))));
        this.mergeRegistrySeedForLoadedModel(modelId, fileName);
        this.onAssembliesReadyCallback?.();
        return;
      }

      const models = viewer.getModels?.() || [];
      const model = models.find(
        (m) =>
          m.modelId === viewerModelId ||
          m.modelId === modelId ||
          m.modelId === `${modelId}.trb` ||
          m.modelId?.includes(modelId)
      );

      if (!model) {
        this.assemblyFacade.loadAssemblyData(modelId);
        this.assemblyFacade.loadWorkPackageData(modelId);
        await firstValueFrom(this.assemblyFacade.workPackageLoadComplete$().pipe(timeout(4000), catchError(() => of(undefined))));
        this.mergeRegistrySeedForLoadedModel(modelId, fileName);
        this.onAssembliesReadyCallback?.();
        return;
      }

      const actualModelId = model.modelId || modelId;
      await this.connectedElementSelection.buildIndex(model, actualModelId);

      const validIds = this.connectedElementSelection.getValidEntityIds();
      if (validIds.size > 0 && !this.perModelEntityIds.has(modelId)) {
        const ids = Array.from(validIds);
        for (const eid of ids) {
          this.indexedEntityIds.add(eid);
        }
        this.perModelEntityIds.set(modelId, ids);
      }

      // Auto-detection of assemblies from model spool tags is disabled.
      // Assemblies are sourced from the seed registry or created manually.
      this.assemblyFacade.loadAssemblyData(modelId);

      this.assemblyFacade.loadWorkPackageData(modelId);
    } catch {
      this.assemblyFacade.loadAssemblyData(modelId);
      this.assemblyFacade.loadWorkPackageData(modelId);
    }

    await firstValueFrom(this.assemblyFacade.workPackageLoadComplete$().pipe(timeout(4000), catchError(() => of(undefined))));
    this.mergeRegistrySeedForLoadedModel(modelId, fileName);
    this.onAssembliesReadyCallback?.();
  }

  inferDomainFromEntities(entityIds: number[]): DomainType {
    const domainCounts = new Map<DomainType, number>();
    for (const entityId of entityIds) {
      const domain = this.connectedElementSelection.getCachedDomain(entityId);
      if (domain && domain !== DomainType.None) {
        domainCounts.set(domain, (domainCounts.get(domain) || 0) + 1);
      }
    }
    let bestDomain = DomainType.Pipe;
    let bestCount = 0;
    for (const [domain, count] of domainCounts) {
      if (count > bestCount) {
        bestCount = count;
        bestDomain = domain;
      }
    }
    return bestDomain;
  }

  getFabUi3DViewerService(): FabUi3DViewerService {
    return this.fabUi3DViewerService;
  }

  getModelCache(): ModelCacheService {
    return this.modelCache;
  }

  clearIndexedEntityIds(): void {
    this.indexedEntityIds.clear();
    this.perModelEntityIds.clear();
  }

  /**
   * Reset all tracked state so a fresh Viewer3dComponent instance
   * (e.g. on the Focus page) can re-load the same models.
   */
  resetForNewSession(): void {
    this.loadedTCModels.clear();
    this.iframeLoadedModels.clear();
    this.pendingModelLoads.clear();
    this.indexedEntityIds.clear();
    this.perModelEntityIds.clear();
    this.nonSelectableModelIds.clear();
    this.hasLoadedModel.set(false);
    this.isModelLoading.set(false);
    this.loadingModelName.set('');
    this.downloadProgress.set(0);
    this.modelLoadChain = Promise.resolve();
    this._viewerInstance = null;
    this._fabViewerIframe = null;
  }

  addToLoadedTCModels(modelId: string, info: { url: string; fileId: string; fileName: string }): void {
    this.loadedTCModels.set(modelId, info);
  }

  deleteFromLoadedTCModels(modelId: string): void {
    this.loadedTCModels.delete(modelId);
  }

  addToIframeLoadedModels(modelId: string): void {
    this.iframeLoadedModels.add(modelId);
  }

  deleteFromIframeLoadedModels(modelId: string): void {
    this.iframeLoadedModels.delete(modelId);
  }

  getIframeLoadedModelsSize(): number {
    return this.iframeLoadedModels.size;
  }
}
