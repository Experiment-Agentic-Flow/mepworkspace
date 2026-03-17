import { Injectable, signal, inject, WritableSignal } from '@angular/core';
import { firstValueFrom, of } from 'rxjs';
import { catchError, filter, take, timeout } from 'rxjs/operators';
import {
  FabUi3DViewerService,
  AssemblyFacade,
  ViewerIntegrationService,
  ConnectedElementSelectionService,
  IFabItem,
  DomainType,
  getNextAssemblyColor,
  ModelCacheService,
} from '@hcworkspace/fabui-design/shared/data-access';
import { VIEWER_TIMING } from '@hcworkspace/fabui-design/shared/util';

export interface LoadedModelInfo {
  modelId: string;
  modelName: string;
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

  readonly hasLoadedModel = signal<boolean>(false);
  readonly isModelLoading = signal<boolean>(false);
  readonly loadingModelName = signal<string>('');
  readonly downloadProgress = signal<number>(0);

  readonly loadedTCModels = new Map<string, { url: string; fileId: string; fileName: string }>();
  readonly iframeLoadedModels = new Set<string>();
  private modelLoadChain: Promise<void> = Promise.resolve();
  private indexedEntityIds = new Set<number>();
  private nonSelectableModelIds = new Set<string>();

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

  getLoadedModels(): LoadedModelInfo[] {
    const models: LoadedModelInfo[] = [];
    for (const [modelId, info] of this.loadedTCModels) {
      models.push({ modelId, modelName: info.fileName });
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
          if (stableCount >= stableThreshold) return;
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
  async requestSpoolIndexAndLoadAssemblies(modelId: string): Promise<void> {
    if (this.hasPendingFocusContextFn()) {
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
            for (const e of newEntities) {
              this.indexedEntityIds.add(e.entityId);
            }

            if (this.connectedElementSelection.hasDetectedSpools()) {
              const assemblies = this.buildAssembliesFromSpoolCache(modelId);
              this.assemblyFacade.setAssemblyData(modelId, assemblies);
              builtFromSpools = true;
            }
          }
        }
      }
    } catch {
      // silently ignored
    }

    if (!builtFromSpools) {
      this.assemblyFacade.loadAssemblyData(modelId);
      this.assemblyFacade.loadWorkPackageData(modelId);
      await this.waitForAssembliesForModel(modelId);
    } else {
      this.assemblyFacade.loadWorkPackageData(modelId);
    }

    this.onAssembliesReadyCallback?.();
    await this.onFinishFocusFlow?.();
  }

  async waitForAssembliesForModel(modelId: string): Promise<void> {
    const hasModelAssemblies = (assemblies: IFabItem[]): boolean =>
      assemblies.some((a) =>
        (a.itemIds ?? []).some((id) => id.startsWith(`${modelId}-`) || id.startsWith(`${modelId}.trb-`))
      );

    await firstValueFrom(
      this.assemblyFacade.allAssemblies$.pipe(
        filter((assemblies) => hasModelAssemblies(assemblies)),
        take(1),
        timeout(4000),
        catchError(() => of(null))
      )
    );
  }

  buildAssembliesFromSpoolCache(modelId: string): IFabItem[] {
    const detectedSpools = this.connectedElementSelection.getDetectedSpools();
    const assemblies: IFabItem[] = [];
    const usedColors: string[] = [];
    const viewerModelId = modelId.endsWith('.trb') ? modelId : modelId + '.trb';

    for (const [spoolTag, entityIds] of detectedSpools) {
      const itemIds = entityIds.map((eid) => `${viewerModelId}-${eid}`);
      const domain = this.inferDomainFromEntities(entityIds);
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

  async buildSpoolIndexAndLoadAssembliesForModel(modelId: string, viewerModelId: string): Promise<void> {
    if (this.hasPendingFocusContextFn()) {
      await this.onFinishFocusFlow?.();
      return;
    }

    try {
      const viewer = this._viewerInstance;
      if (!viewer) {
        this.assemblyFacade.loadAssemblyData(modelId);
        this.assemblyFacade.loadWorkPackageData(modelId);
        await this.waitForAssembliesForModel(modelId);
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
        await this.waitForAssembliesForModel(modelId);
        this.onAssembliesReadyCallback?.();
        return;
      }

      const actualModelId = model.modelId || modelId;
      await this.connectedElementSelection.buildIndex(model, actualModelId);

      if (this.connectedElementSelection.hasDetectedSpools()) {
        const assemblies = this.buildAssembliesFromSpoolCache(modelId);
        this.assemblyFacade.setAssemblyData(modelId, assemblies);
      } else {
        this.assemblyFacade.loadAssemblyData(modelId);
      }

      this.assemblyFacade.loadWorkPackageData(modelId);
    } catch {
      this.assemblyFacade.loadAssemblyData(modelId);
      this.assemblyFacade.loadWorkPackageData(modelId);
    }

    await this.waitForAssembliesForModel(modelId);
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
