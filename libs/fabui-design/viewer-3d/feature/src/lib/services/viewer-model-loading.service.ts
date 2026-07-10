import { Injectable, signal, inject, isDevMode } from '@angular/core';
import { firstValueFrom, of } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';
import {
  AssemblyFacade,
  ViewerIntegrationService,
  FocusNavigationContextService,
} from '@hcworkspace/fabui-design/shared/data-access';

export interface LoadedModelInfo {
  modelId: string;
  modelName: string;
  /** Panel classification when known (used for BOM / analytics). */
  classification?: 'corsa' | 'reference' | 'other';
}

@Injectable({ providedIn: 'root' })
export class ViewerModelLoadingService {
  private readonly assemblyFacade = inject(AssemblyFacade);
  private readonly focusNavContext = inject(FocusNavigationContextService);

  readonly hasLoadedModel = signal<boolean>(false);
  readonly isModelLoading = signal<boolean>(false);
  readonly loadingModelName = signal<string>('');
  readonly downloadProgress = signal<number>(0);

  /**
   * Host-downloaded tarball-era loads. Always EMPTY since the FAB-563
   * decommission (the federated remote owns model downloads); the field
   * survives because BOM full-asset heuristics and reference-visual sweeps
   * still read it. Remove with the dormant consumers in a later cleanup.
   */
  readonly loadedTCModels = new Map<string, { url: string; fileId: string; fileName: string }>();
  /**
   * Models loaded through the federated viewer (the remote owns the download;
   * they never enter {@link loadedTCModels}). Renamed from
   * `iframeLoadedModels` in the FAB-563 decommission.
   */
  readonly federatedLoadedModels = new Set<string>();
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
    if (this.federatedLoadedModels.has(modelId) || this.loadedTCModels.has(modelId)) {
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
    // Federated loads never hit `loadedTCModels`; BOM still needs modelId for full-asset heuristics.
    for (const modelId of this.federatedLoadedModels) {
      if (!this.loadedTCModels.has(modelId)) {
        models.push({ modelId, modelName: modelId });
      }
    }
    return models;
  }

  getIndexedEntityIds(): Set<number> {
    return this.indexedEntityIds;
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
   * Load assemblies/work packages + seed data for a loaded model.
   * (The iframe-era connectivity scan that used to precede this was removed in
   * the FAB-563 decommission; connectivity is descoped for the federated
   * viewer per integration-plan decision D8.)
   */
  async requestSpoolIndexAndLoadAssemblies(modelId: string, fileName?: string): Promise<void> {
    if (this.hasPendingFocusContextFn()) {
      await this.onFinishFocusFlow?.();
      return;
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
    this.federatedLoadedModels.clear();
    this.pendingModelLoads.clear();
    this.indexedEntityIds.clear();
    this.perModelEntityIds.clear();
    this.nonSelectableModelIds.clear();
    this.hasLoadedModel.set(false);
    this.isModelLoading.set(false);
    this.loadingModelName.set('');
    this.downloadProgress.set(0);
  }

  addToFederatedLoadedModels(modelId: string): void {
    this.federatedLoadedModels.add(modelId);
  }

  deleteFromFederatedLoadedModels(modelId: string): void {
    this.federatedLoadedModels.delete(modelId);
  }

  getFederatedLoadedModelsSize(): number {
    return this.federatedLoadedModels.size;
  }
}
