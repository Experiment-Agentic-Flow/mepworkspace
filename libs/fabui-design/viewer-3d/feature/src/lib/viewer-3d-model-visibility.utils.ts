import { ElementRef } from '@angular/core';
import {
  AssemblyFacade,
  ConnectedElementSelectionService,
  FabUi3DViewerService,
  ModelCacheService,
  ViewerIntegrationService,
} from '@hcworkspace/fabui-design/shared/data-access';
import { FSObject, type FileEntry, type Project as TcProject } from 'trimble-connect-sdk';
import { ViewerModelLoadingService, ViewerThemeService } from './services';
import { FabViewerIframeComponent } from './components/fab-viewer-iframe/fab-viewer-iframe.component';
import { ErrorLike, TcFabViewerElement, ViewerInstanceLike } from './viewer-3d.types';

export interface SetModelVisibilityOptions {
  useIframeMode: boolean;
  modelId: string;
  visible: boolean;
  fileName?: string;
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

  if (options.useIframeMode) {
    if (!options.fabViewerIframe) {
      throw new Error('Iframe viewer not ready');
    }

    if (visible) {
      modelLoading.isModelLoading.set(true);
      modelLoading.loadingModelName.set(fileName || modelId);
      modelLoading.downloadProgress.set(0);

      const isTCFile = isTrimbleConnectFile(modelId);
      let modelUrl: string;

      if (isTCFile) {
        const format = getTrbFormatIfNeeded(fileName);
        const downloadUrlResponse = await options.fabUi3DViewerService.getConnectFileDownloadUrl(modelId, format);
        modelUrl = downloadUrlResponse.url;
      } else {
        modelUrl = window.location.origin + modelId;
      }

      options.fabViewerIframe.loadModel(modelId, modelUrl, true);
    } else {
      options.fabViewerIframe.unloadModel(modelId);
      modelLoading.deleteFromIframeLoadedModels(modelId);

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
        viewerHost.modelData = undefined;
        viewerHost.modelId = undefined;
        await new Promise((resolve) => setTimeout(resolve, 50));
        viewerHost.modelId = viewerModelId;
        viewerHost.modelData = modelArrayBuffer;
      }

      await new Promise((resolve) => setTimeout(resolve, 500));
      for (let i = 0; i < 5; i++) {
        window.dispatchEvent(new Event('resize'));
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      const pollStart = Date.now();
      const maxWait = 30000;
      let modelFound = false;
      while (!modelFound && Date.now() - pollStart < maxWait) {
        window.dispatchEvent(new Event('resize'));
        viewerInstance.invalidate?.();
        await new Promise((resolve) => setTimeout(resolve, 500));

        try {
          const models = viewerInstance.getModels?.() || [];
          modelFound = models.some(
            (model) => model.modelId === viewerModelId || model.modelId === modelId || model.modelId?.includes(modelId)
          );

          if (!modelFound && models.length > 1) {
            const nonMarkup = models.filter((model) => model.modelId !== 'markup');
            modelFound = nonMarkup.length > 0;
          }
        } catch {
          // polling fallback
        }
      }

      if (!modelFound) {
        throw new Error(`Model ${modelId} did not appear within ${maxWait / 1000}s`);
      }

      modelLoading.hasLoadedModel.set(true);
      viewerIntegration.updateCurrentModelId(modelId);
      modelLoading.setViewerInstance(viewerInstance);
      modelLoading.buildSpoolIndexAndLoadAssembliesForModel(modelId, viewerModelId);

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
      const models = viewerInstance.getModels?.() || [];
      const nonMarkupModels = models.filter((model) => !String(model.modelId || '').includes('markup'));

      let matchingModel = nonMarkupModels.find(
        (model) =>
          model.modelId === modelId ||
          model.modelId === `${modelId}.trb` ||
          String(model.modelId || '').includes(modelId)
      );

      if (!matchingModel && nonMarkupModels.length === 1) {
        matchingModel = nonMarkupModels[0];
      }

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
    modelLoading.isModelLoading.set(false);
    modelLoading.loadingModelName.set('');
    modelLoading.downloadProgress.set(0);
  }
}
