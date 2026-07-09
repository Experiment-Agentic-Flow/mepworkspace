import { signal } from '@angular/core';
import type {
  AssemblyFacade,
  ConnectedElementSelectionService,
  ViewerIntegrationService,
} from '@hcworkspace/fabui-design/shared/data-access';
import type { FederatedViewerPortService, ViewerModelLoadingService } from './services';
import { setViewerModelVisibility, SetModelVisibilityOptions } from './viewer-3d-model-visibility.utils';

/**
 * Covers the FEDERATED branch of setViewerModelVisibility (integration plan
 * §8.2). The tarball and iframe branches predate this spec and are exercised
 * manually / at higher levels.
 */
describe('setViewerModelVisibility (federated mode)', () => {
  let port: {
    ensureInitialized: jest.Mock;
    loadModel: jest.Mock;
    unloadModel: jest.Mock;
  };
  let modelLoading: {
    isModelLoading: ReturnType<typeof signal<boolean>>;
    loadingModelName: ReturnType<typeof signal<string>>;
    downloadProgress: ReturnType<typeof signal<number>>;
    hasLoadedModel: ReturnType<typeof signal<boolean>>;
    tryStartModelLoad: jest.Mock;
    finishModelLoad: jest.Mock;
    deleteFromIframeLoadedModels: jest.Mock;
    removeNonSelectableModel: jest.Mock;
    getIframeLoadedModelsSize: jest.Mock;
    clearIndexedEntityIds: jest.Mock;
  };
  let assemblyFacade: { clearModelData: jest.Mock; unloadModelData: jest.Mock };
  let connectedElementSelection: { clearIndex: jest.Mock };
  let updateModelPanelVisibility: jest.Mock;
  let selectedProject: { id: string } | null;

  function options(overrides: Partial<SetModelVisibilityOptions> = {}): SetModelVisibilityOptions {
    return {
      useIframeMode: false,
      useFederatedMode: true,
      federatedViewerPort: port as unknown as FederatedViewerPortService,
      modelId: 'm1',
      visible: true,
      fileName: 'model-a.ifc',
      viewerInstance: null,
      setViewerInstance: jest.fn(),
      fabUi3DViewerService: {} as never,
      modelCache: {} as never,
      assemblyFacade: assemblyFacade as unknown as AssemblyFacade,
      viewerIntegration: {} as unknown as ViewerIntegrationService,
      connectedElementSelection: connectedElementSelection as unknown as ConnectedElementSelectionService,
      viewerTheme: {} as never,
      modelLoading: modelLoading as unknown as ViewerModelLoadingService,
      getSelectedProject: () => selectedProject,
      getTcFiles: () => undefined,
      updateModelPanelVisibility,
      getContinuousRenderingTimer: () => null,
      setContinuousRenderingTimer: jest.fn(),
      getErrorMessage: (_e, fallback) => fallback,
      toastError: jest.fn(),
      ...overrides,
    };
  }

  beforeEach(() => {
    port = {
      ensureInitialized: jest.fn(),
      loadModel: jest.fn(),
      unloadModel: jest.fn(),
    };
    modelLoading = {
      isModelLoading: signal(false),
      loadingModelName: signal(''),
      downloadProgress: signal(0),
      hasLoadedModel: signal(true),
      tryStartModelLoad: jest.fn().mockReturnValue(true),
      finishModelLoad: jest.fn(),
      deleteFromIframeLoadedModels: jest.fn(),
      removeNonSelectableModel: jest.fn(),
      getIframeLoadedModelsSize: jest.fn().mockReturnValue(0),
      clearIndexedEntityIds: jest.fn(),
    };
    assemblyFacade = { clearModelData: jest.fn(), unloadModelData: jest.fn() };
    connectedElementSelection = { clearIndex: jest.fn() };
    updateModelPanelVisibility = jest.fn();
    selectedProject = { id: 'tc-project-1' };
  });

  it('throws when the port is missing', async () => {
    await expect(
      setViewerModelVisibility(options({ federatedViewerPort: undefined })),
    ).rejects.toThrow('Federated viewer port not ready');
  });

  describe('load (visible = true)', () => {
    it('skips duplicate loads via the shared in-flight guard', async () => {
      modelLoading.tryStartModelLoad.mockReturnValue(false);

      await setViewerModelVisibility(options());

      expect(port.loadModel).not.toHaveBeenCalled();
      expect(port.ensureInitialized).not.toHaveBeenCalled();
    });

    it('initializes the project context and loads by file id with fitToView', async () => {
      await setViewerModelVisibility(options());

      expect(port.ensureInitialized).toHaveBeenCalledWith({
        projectId: 'tc-project-1',
        accountId: '',
        region: 'us',
      });
      expect(port.loadModel).toHaveBeenCalledWith('m1', { fitToView: true });
      expect(modelLoading.isModelLoading()).toBe(true);
      expect(modelLoading.loadingModelName()).toBe('model-a.ifc');
      expect(modelLoading.downloadProgress()).toBe(0);
    });

    it('suppresses the post-load fit when the focus flow asks for it', async () => {
      await setViewerModelVisibility(options({ skipPostLoadFitToView: true }));

      expect(port.loadModel).toHaveBeenCalledWith('m1', { fitToView: false });
    });

    it('still loads (without initializing) when no project is selected', async () => {
      selectedProject = null;

      await setViewerModelVisibility(options());

      expect(port.ensureInitialized).not.toHaveBeenCalled();
      expect(port.loadModel).toHaveBeenCalledWith('m1', { fitToView: true });
    });
  });

  describe('unload (visible = false)', () => {
    it('unloads via the port and clears all state when the last model goes', async () => {
      modelLoading.getIframeLoadedModelsSize.mockReturnValue(0);

      await setViewerModelVisibility(options({ visible: false }));

      expect(modelLoading.finishModelLoad).toHaveBeenCalledWith('m1');
      expect(port.unloadModel).toHaveBeenCalledWith('m1');
      expect(modelLoading.deleteFromIframeLoadedModels).toHaveBeenCalledWith('m1');
      expect(modelLoading.hasLoadedModel()).toBe(false);
      expect(connectedElementSelection.clearIndex).toHaveBeenCalled();
      expect(modelLoading.clearIndexedEntityIds).toHaveBeenCalled();
      expect(assemblyFacade.clearModelData).toHaveBeenCalled();
      expect(updateModelPanelVisibility).toHaveBeenCalledWith('m1', false);
    });

    it('only unloads the model data when other models remain', async () => {
      modelLoading.getIframeLoadedModelsSize.mockReturnValue(1);

      await setViewerModelVisibility(options({ visible: false }));

      expect(assemblyFacade.unloadModelData).toHaveBeenCalledWith('m1');
      expect(assemblyFacade.clearModelData).not.toHaveBeenCalled();
      expect(modelLoading.hasLoadedModel()).toBe(true);
    });
  });
});
