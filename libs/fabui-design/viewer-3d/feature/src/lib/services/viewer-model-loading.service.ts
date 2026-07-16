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
   * Models loaded through the federated viewer (the remote owns the download).
   * Renamed from `iframeLoadedModels` in the FAB-563 decommission.
   */
  readonly federatedLoadedModels = new Set<string>();
  private nonSelectableModelIds = new Set<string>();

  /**
   * Models currently in-flight (loading). Guards against duplicate
   * loadModel calls that would flood the main thread with redundant work.
   */
  private pendingModelLoads = new Set<string>();

  private onAssembliesReadyCallback: (() => void) | null = null;
  private onFinishFocusFlow: (() => void | Promise<void>) | null = null;
  private preFocusFlowRemap: ((modelId: string) => Promise<void>) | null = null;
  private hasPendingFocusContextFn: () => boolean = () => false;

  setAssembliesReadyCallback(cb: () => void): void {
    this.onAssembliesReadyCallback = cb;
  }

  setFinishFocusFlow(fn: () => void | Promise<void>): void {
    this.onFinishFocusFlow = fn;
  }

  setPreFocusFlowRemap(fn: (modelId: string) => Promise<void>): void {
    this.preFocusFlowRemap = fn;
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
    if (this.federatedLoadedModels.has(modelId)) {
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
    // BOM full-asset heuristics key off the model id; the remote owns file
    // names, so the id doubles as the display name here.
    return [...this.federatedLoadedModels].map((modelId) => ({ modelId, modelName: modelId }));
  }

  getNonSelectableModelIds(): Set<string> {
    return this.nonSelectableModelIds;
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
   * viewer per integration-plan decision D8. Renamed from the misleading
   * `requestSpoolIndexAndLoadAssemblies` — it builds no spool index.)
   */
  async loadAssembliesAndSeed(modelId: string, fileName?: string): Promise<void> {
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
      await this.preFocusFlowRemap?.(modelId);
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

  /**
   * Reset all tracked state so a fresh Viewer3dComponent instance
   * (e.g. on the Focus page) can re-load the same models.
   */
  resetForNewSession(): void {
    this.federatedLoadedModels.clear();
    this.pendingModelLoads.clear();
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
