import { ElementRef } from '@angular/core';
import {
  AssemblyFacade,
  ConnectedElementSelectionService,
  FabUi3DViewerService,
  ModelCacheService,
  ViewerIntegrationService,
} from '@hcworkspace/fabui-design/shared/data-access';
import { FSObject, type FileEntry, type Project as TcProject } from 'trimble-connect-sdk';
import { FederatedViewerPortService, ViewerModelLoadingService, ViewerThemeService } from './services';
import { FabViewerIframeComponent } from './components/fab-viewer-iframe/fab-viewer-iframe.component';
import { ErrorLike, TcFabViewerElement, ViewerInstanceLike } from './viewer-3d.types';

export interface SetModelVisibilityOptions {
  useIframeMode: boolean;
  /** Module-federation mode: load/unload via the ViewerPort; wins over useIframeMode. */
  useFederatedMode?: boolean;
  /** Required when useFederatedMode is true. */
  federatedViewerPort?: FederatedViewerPortService;
  modelId: string;
  visible: boolean;
  fileName?: string;
  /**
   * When true, skip the post-load `camera.fitToView(modelId)` that frames the **entire** model.
   * Use for the Focus page flow: `finishFocusFlow` applies the silent filter then `zoomToElements`
   * to the assembly/WP. Without this, the full-model fit fights the focused zoom and feels like
   * "zoom to the whole model even though the rest is hidden".
   */
  skipPostLoadFitToView?: boolean;
  fabViewerIframe?: FabViewerIframeComponent;
  viewerElement?: ElementRef;
  viewerInstance: ViewerInstanceLike | null;
  setViewerInstance: (instance: ViewerInstanceLike | null) => void;
  fabUi3DViewerService: FabUi3DViewerService;
  modelCache: ModelCacheService;
  assemblyFacade: AssemblyFacade;
  viewerIntegration: ViewerIntegrationService;
  connectedElementSelection: ConnectedElementSelectionService;
  viewerTheme: ViewerThemeService;
  modelLoading: ViewerModelLoadingService;
  getSelectedProject: () => unknown | null;
  getTcFiles: () => FSObject[] | undefined;
  updateModelPanelVisibility: (modelId: string, visible: boolean) => void;
  getContinuousRenderingTimer: () => ReturnType<typeof setTimeout> | null;
  setContinuousRenderingTimer: (timer: ReturnType<typeof setTimeout> | null) => void;
  getErrorMessage: (error: unknown, fallback: string) => string;
  toastError: (message: string) => void;
  /**
   * Called once a model is confirmed in the viewer in direct (tarball) mode, **before**
   * the spool/connectivity index runs. Use for model-level visuals (e.g. reference opacity)
   * that do not require entity enumeration.
   */
  onDirectModeModelLoaded?: (modelId: string) => void;
  /**
   * Called after the connectivity index finishes building in direct (tarball) mode.
   */
  onDirectModeIndexReady?: (modelId: string) => void;
}

function isTrimbleConnectFile(modelId: string): boolean {
  return modelId.length < 20 && !modelId.includes('/') && !modelId.includes('.');
}

function getTrbFormatIfNeeded(fileName?: string): string | undefined {
  if (!fileName) return undefined;
  const ext = fileName.toLowerCase().split('.').pop();
  return ['ifc', 'rvt', 'skp', 'tekla'].includes(ext || '') ? 'trb' : undefined;
}

export async function setViewerModelVisibility(options: SetModelVisibilityOptions): Promise<void> {
  const { modelId, visible, fileName, modelLoading, assemblyFacade, viewerIntegration, connectedElementSelection } =
    options;

  if (options.useFederatedMode) {
    const port = options.federatedViewerPort;
    if (!port) {
      throw new Error('Federated viewer port not ready');
    }

    if (visible) {
      if (!modelLoading.tryStartModelLoad(modelId)) {
        return;
      }

      modelLoading.isModelLoading.set(true);
      modelLoading.loadingModelName.set(fileName || modelId);
      modelLoading.downloadProgress.set(0);

      // The remote loads the model itself by Trimble Connect file id; the host
      // only supplies project context (idempotent per project - see the port).
      // TODO(FAB-611 §8.3): region is assumed 'us' until real project region
      // context is wired through fabui-design.
      const tcProjectId = (options.getSelectedProject() as TcProject | null)?.id;
      if (tcProjectId) {
        port.ensureInitialized({ projectId: tcProjectId, accountId: '', region: 'us' });
      }

      port.loadModel(modelId, { fitToView: options.skipPostLoadFitToView !== true });
      // Completion/failure arrives via the port's loadedModelIds$/lastError$
      // streams, relayed by FederatedViewerHostComponent outputs.
    } else {
      modelLoading.finishModelLoad(modelId);
      port.unloadModel(modelId);
      // Federated loads share the iframe bookkeeping set: both are
      // "bridge-loaded" models that never enter loadedTCModels.
      modelLoading.deleteFromIframeLoadedModels(modelId);
      modelLoading.removeNonSelectableModel(modelId, viewerIntegration);

      if (modelLoading.getIframeLoadedModelsSize() === 0) {
        modelLoading.hasLoadedModel.set(false);
        connectedElementSelection.clearIndex();
        modelLoading.clearIndexedEntityIds();
        assemblyFacade.clearModelData();
      } else {
        assemblyFacade.unloadModelData(modelId);
      }

      options.updateModelPanelVisibility(modelId, false);
    }
    return;
  }

  if (options.useIframeMode) {
    if (!options.fabViewerIframe) {
      throw new Error('Iframe viewer not ready');
    }

    if (visible) {
      if (!modelLoading.tryStartModelLoad(modelId)) {
        return;
      }

      modelLoading.isModelLoading.set(true);
      modelLoading.loadingModelName.set(fileName || modelId);
      modelLoading.downloadProgress.set(0);

      const isTCFile = isTrimbleConnectFile(modelId);
      let modelUrl: string;

      try {
        if (isTCFile) {
          const format = getTrbFormatIfNeeded(fileName);
          const downloadUrlResponse = await options.fabUi3DViewerService.getConnectFileDownloadUrl(modelId, format);
          modelUrl = downloadUrlResponse.url;
        } else {
          modelUrl = window.location.origin + modelId;
        }
      } catch (err) {
        modelLoading.finishModelLoad(modelId);
        throw err;
      }

      options.fabViewerIframe.loadModel(modelId, modelUrl, options.skipPostLoadFitToView !== true);
    } else {
      modelLoading.finishModelLoad(modelId);
      options.fabViewerIframe.unloadModel(modelId);
      modelLoading.deleteFromIframeLoadedModels(modelId);
      modelLoading.removeNonSelectableModel(modelId, viewerIntegration);

      if (modelLoading.getIframeLoadedModelsSize() === 0) {
        modelLoading.hasLoadedModel.set(false);
        connectedElementSelection.clearIndex();
        modelLoading.clearIndexedEntityIds();
        assemblyFacade.clearModelData();
      } else {
        assemblyFacade.unloadModelData(modelId);
      }

      options.updateModelPanelVisibility(modelId, false);
    }
    return;
  }

  let viewerInstance = options.viewerInstance;
  if (!viewerInstance && options.viewerElement) {
    const webComp = options.viewerElement.nativeElement as TcFabViewerElement;
    viewerInstance = webComp.viewer || webComp._viewer || webComp.viewerInstance || null;

    if (!viewerInstance) {
      const web3dElement = webComp.querySelector('web3d-viewer');
      const viewerApi = web3dElement as (Element & ViewerInstanceLike) | null;
      if (viewerApi && typeof viewerApi.getModels === 'function') {
        viewerInstance = viewerApi;
      }
    }

    if (viewerInstance) {
      options.setViewerInstance(viewerInstance);
      options.viewerTheme.updateBackgroundColorFromTheme(viewerInstance);
    }
  }

  if (!viewerInstance) {
    throw new Error('Viewer instance not ready');
  }

  try {
    if (visible) {
      if (!modelLoading.tryStartModelLoad(modelId)) {
        return;
      }

      await modelLoading.getModelLoadChain();
      modelLoading.isModelLoading.set(true);
      modelLoading.loadingModelName.set(fileName || modelId);
      modelLoading.downloadProgress.set(0);

      let modelLoadUrl: string;
      let modelArrayBuffer: ArrayBuffer;
      let versionId: string | undefined;
      const isTCFile = isTrimbleConnectFile(modelId);

      if (isTCFile) {
        const format = getTrbFormatIfNeeded(fileName);

        try {
          const downloadUrlResponse = await options.fabUi3DViewerService.getConnectFileDownloadUrl(modelId, format);
          modelLoadUrl = downloadUrlResponse.url;
          versionId = downloadUrlResponse.versionId;
          modelLoading.addToLoadedTCModels(modelId, {
            url: modelLoadUrl,
            fileId: modelId,
            fileName: fileName || modelId,
          });
        } catch (downloadError: unknown) {
          const downloadErr = downloadError as ErrorLike;
          if (downloadErr?.status === 404 && format === 'trb') {
            try {
              const project = options.getSelectedProject();
              const files = options.getTcFiles();
              const file = files?.find((candidate) => candidate.id === modelId);

              if (!project || !file) {
                throw new Error('Project or file information not available');
              }

              const fileType = fileName?.split('.').pop()?.toUpperCase() || 'this file';
              const proceed = confirm(
                `This ${fileType} file needs to be converted before viewing.\n\n` +
                  `This process may take a few minutes. Would you like to start the conversion now?`
              );

              if (!proceed) {
                throw new Error('Conversion cancelled by user');
              }

              await options.fabUi3DViewerService.convertFileToTRB(
                project as unknown as TcProject,
                file as unknown as FileEntry
              );
              const convertedUrlResponse = await options.fabUi3DViewerService.getConnectFileDownloadUrl(
                modelId,
                format
              );
              modelLoadUrl = convertedUrlResponse.url;
              versionId = convertedUrlResponse.versionId;
              modelLoading.addToLoadedTCModels(modelId, {
                url: modelLoadUrl,
                fileId: modelId,
                fileName: fileName || modelId,
              });
            } catch (conversionError: unknown) {
              const fileType = fileName?.split('.').pop()?.toUpperCase() || 'this file';
              options.toastError(
                `Failed to convert ${fileType} file. Error: ${options.getErrorMessage(conversionError, 'Unknown error')}. Please try opening this file in Trimble Connect Web first.`
              );
              throw conversionError;
            }
          } else {
            throw downloadError;
          }
        }

        const cachedModel = await options.modelCache.get(modelId, versionId);
        if (cachedModel) {
          modelLoading.downloadProgress.set(100);
          modelArrayBuffer = cachedModel;
        } else {
          modelArrayBuffer = await modelLoading.fetchModelWithProgress(modelLoadUrl);
          options.modelCache.set(modelId, versionId, modelArrayBuffer, fileName).catch(() => undefined);
        }
      } else {
        modelLoadUrl = modelId;
        modelArrayBuffer = await modelLoading.fetchModelWithProgress(modelLoadUrl);
      }

      const viewerModelId = modelId;
      const tcFabViewer = options.viewerElement?.nativeElement;

      const currentTimer = options.getContinuousRenderingTimer();
      if (currentTimer) {
        clearTimeout(currentTimer);
        options.setContinuousRenderingTimer(null);
      }
      if (viewerInstance.settings) {
        viewerInstance.settings.continuousRendering = true;
      }

      if (tcFabViewer) {
        const viewerHost = tcFabViewer as TcFabViewerElement;
        viewerHost.modelId = viewerModelId;
        viewerHost.modelData = modelArrayBuffer;
      }

      // Snapshot the non-markup model count BEFORE the viewer processes the new model
      // so the fallback below can detect a genuine addition rather than pre-existing models.
      const preLoadModels = viewerInstance.getModels?.() || [];
      const preLoadNonMarkupCount = preLoadModels.filter((m) => m.modelId !== 'markup').length;

      const isModelPresent = (): boolean => {
        try {
          const models = viewerInstance!.getModels?.() || [];
          if (
            models.some(
              (model) =>
                model.modelId === viewerModelId || model.modelId === modelId || model.modelId?.includes(modelId)
            )
          ) {
            return true;
          }
          const nonMarkup = models.filter((model) => model.modelId !== 'markup');
          return nonMarkup.length > preLoadNonMarkupCount;
        } catch {
          return false;
        }
      };

      // Check immediately — the SolidJS createEffect may have already loaded the model
      // via a parallel trigger before we enter the polling loop.
      let modelFound = isModelPresent();

      if (!modelFound) {
        const pollStart = Date.now();
        const maxWait = 30000;
        while (!modelFound && Date.now() - pollStart < maxWait) {
          await new Promise((resolve) => setTimeout(resolve, 500));
          modelFound = isModelPresent();
        }
      }

      // Single resize after model is confirmed loaded to ensure canvas dimensions are correct
      window.dispatchEvent(new Event('resize'));

      if (!modelFound) {
        throw new Error(`Model ${modelId} did not appear within 30s`);
      }

      // The tc-fab-viewer-3d web component fires repeated internal camera.fitToView()
      // calls (no args → full scene) on a timer after model load. When a focus pipeline
      // will frame specific entities later, suppress those blanket fits so they don't
      // override the targeted zoom.
      if (options.skipPostLoadFitToView && viewerInstance.camera?.fitToView && !(viewerInstance.camera as any).__fitGuardActive) {
        const _origFit = viewerInstance.camera.fitToView.bind(viewerInstance.camera);
        (viewerInstance.camera as any).__fitGuardActive = true;
        (viewerInstance.camera as any).__origFitToView = _origFit;

        viewerInstance.camera.fitToView = function (...args: any[]) {
          const hasModels = args[0] && (args[0] as any).models;
          if (!hasModels) return Promise.resolve();
          return _origFit(...args);
        };

        // Restore original after the internal burst settles (~3s covers observed ~1s window with margin)
        setTimeout(() => {
          if ((viewerInstance.camera as any).__fitGuardActive) {
            viewerInstance.camera!.fitToView = (viewerInstance.camera as any).__origFitToView;
            (viewerInstance.camera as any).__fitGuardActive = false;
          }
        }, 3000);
      }

      // Non-TC URLs (e.g. `/assets/.../*.trb`) never registered in `loadedTCModels`; BOM uses that list to
      // choose the full Westminster JSON vs the ~40-row mock.
      if (!isTCFile) {
        modelLoading.addToLoadedTCModels(modelId, {
          url: modelLoadUrl,
          fileId: modelId,
          fileName: fileName || modelId,
        });
      }

      modelLoading.hasLoadedModel.set(true);
      viewerIntegration.updateCurrentModelId(modelId);
      modelLoading.setViewerInstance(viewerInstance);
      options.onDirectModeModelLoaded?.(modelId);
      modelLoading.buildSpoolIndexAndLoadAssembliesForModel(modelId, viewerModelId, fileName)
        .then(() => options.onDirectModeIndexReady?.(modelId));

      if (!options.skipPostLoadFitToView) {
        if (viewerInstance.camera?.fitToView) {
          try {
            await viewerInstance.camera.fitToView(viewerModelId);
          } catch {
            try {
              await viewerInstance.camera.fitToView();
            } catch {
              // ignore
            }
          }
        } else if (viewerInstance.fitToView) {
          await viewerInstance.fitToView();
        }
      }

      const viewerRef = viewerInstance;
      const renderTimer = setTimeout(() => {
        if (viewerRef?.settings) {
          viewerRef.settings.continuousRendering = false;
        }
        options.setContinuousRenderingTimer(null);
      }, 5000);
      options.setContinuousRenderingTimer(renderTimer);
      modelLoading.setModelLoadChain(modelLoading.waitForGeometryStabilization());
    } else {
      modelLoading.finishModelLoad(modelId);
      const models = viewerInstance.getModels?.() || [];
      const nonMarkupModels = models.filter((model) => !String(model.modelId || '').includes('markup'));

      const matchingModel = nonMarkupModels.find(
        (model) =>
          model.modelId === modelId ||
          model.modelId === `${modelId}.trb` ||
          String(model.modelId || '').includes(modelId)
      );

      if (matchingModel) {
        const unloadModelId = matchingModel.modelId || modelId;
        await viewerInstance.unload?.(unloadModelId, { fitToView: false });

        modelLoading.deleteFromLoadedTCModels(modelId);
        modelLoading.getNonSelectableModelIds().delete(matchingModel.modelId || modelId);
        viewerIntegration.setNonSelectableModels(modelLoading.getNonSelectableModelIds());

        const remainingModels = viewerInstance.getModels?.() || [];
        const nonMarkupRemaining = remainingModels.filter((model) => !String(model.modelId || '').includes('markup'));
        if (nonMarkupRemaining.length === 0) {
          modelLoading.hasLoadedModel.set(false);
          connectedElementSelection.clearIndex();
          modelLoading.clearIndexedEntityIds();
          assemblyFacade.clearModelData();
        } else {
          assemblyFacade.unloadModelData(modelId);
        }
      }
    }
  } finally {
    modelLoading.finishModelLoad(modelId);
    modelLoading.isModelLoading.set(false);
    modelLoading.loadingModelName.set('');
    modelLoading.downloadProgress.set(0);
  }
}
