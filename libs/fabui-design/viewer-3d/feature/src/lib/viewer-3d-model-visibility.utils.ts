import {
  AssemblyFacade,
  ConnectedElementSelectionService,
  ViewerIntegrationService,
} from '@hcworkspace/fabui-design/shared/data-access';
import { type Project as TcProject } from 'trimble-connect-sdk';
import { FederatedViewerPortService, ViewerModelLoadingService } from './services';

export interface SetModelVisibilityOptions {
  /** Load/unload goes through the federated ViewerPort (the only viewer since FAB-563). */
  federatedViewerPort: FederatedViewerPortService;
  modelId: string;
  visible: boolean;
  fileName?: string;
  /**
   * When true, skip the post-load fit that frames the **entire** model.
   * Use for the Focus page flow: `finishFocusFlow` applies the silent filter then `zoomToElements`
   * to the assembly/WP. Without this, the full-model fit fights the focused zoom and feels like
   * "zoom to the whole model even though the rest is hidden".
   */
  skipPostLoadFitToView?: boolean;
  assemblyFacade: AssemblyFacade;
  viewerIntegration: ViewerIntegrationService;
  connectedElementSelection: ConnectedElementSelectionService;
  modelLoading: ViewerModelLoadingService;
  getSelectedProject: () => unknown | null;
  updateModelPanelVisibility: (modelId: string, visible: boolean) => void;
}

export async function setViewerModelVisibility(options: SetModelVisibilityOptions): Promise<void> {
  const { modelId, visible, fileName, modelLoading, assemblyFacade, viewerIntegration, connectedElementSelection } =
    options;
  const port = options.federatedViewerPort;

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
    modelLoading.deleteFromFederatedLoadedModels(modelId);
    viewerIntegration.setLoadedFederatedModels(modelLoading.federatedLoadedModels);
    modelLoading.removeNonSelectableModel(modelId, viewerIntegration);

    if (modelLoading.getFederatedLoadedModelsSize() === 0) {
      modelLoading.hasLoadedModel.set(false);
      connectedElementSelection.clearIndex();
      modelLoading.clearIndexedEntityIds();
      assemblyFacade.clearModelData();
    } else {
      assemblyFacade.unloadModelData(modelId);
    }

    options.updateModelPanelVisibility(modelId, false);
  }
}
