import { createReducer, on } from '@ngrx/store';
import * as ModelsActions from './models.actions';
import { Model3D } from '@hcworkspace/livecount/models/model';
import {
  modelsOrchestratorInitialState,
  modelsOrchestratorReducer,
  ModelsOrchestratorState,
} from './models-orchestrator/models-orchestrator.reducer';

export const MODELS_FEATURE_KEY = 'models';

export interface ModelsState {
  modelsList: Model3D[];
  modelsLoaded: boolean;
  modelsLoadError?: any;
  selectedConnectFileId?: string;
  isModelsOperationInProgress: boolean;
  model3DTakeoffItemsAdded?: boolean;
  modelsOrchestratorState: ModelsOrchestratorState;
  modelConversionInProgress?: number;
}
export const initialState: ModelsState = {
  modelsList: [],
  modelsLoaded: false,
  modelsLoadError: undefined,
  selectedConnectFileId: undefined,
  isModelsOperationInProgress: false,
  model3DTakeoffItemsAdded: undefined,
  modelConversionInProgress: undefined,
  modelsOrchestratorState: modelsOrchestratorInitialState,
};

export const partialModelsReducer = createReducer<ModelsState>(
  initialState,
  on(ModelsActions.loadModels, (state) => {
    return {
      ...state,
      modelsList: [],
      modelsLoaded: false,
      modelsLoadError: undefined,
      model3DTakeoffItemsAdded: undefined,
      isModelsOperationInProgress: false,
      modelConversionInProgress: undefined,
      selectedConnectFileId: state.selectedConnectFileId,
      modelsOrchestratorState: modelsOrchestratorInitialState,
    };
  }),
  on(ModelsActions.modelsLoaded, (state, action) => ({
    ...state,
    modelsList: action.models,
    modelsLoaded: true,
  })),
  on(ModelsActions.modelsLoadError, (state, action) => ({
    ...state,
    modelsList: [],
    modelsLoaded: false,
    modelsLoadError: action.error,
  })),
  on(ModelsActions.addModel, (state, action) => ({
    ...state,
    model3DTakeoffItemsAdded: undefined,
    modelConversionInProgress: 0,
  })),
  on(ModelsActions.addModelSuccess, (state, action) => ({
    ...state,
    modelsList: [...(state.modelsList ?? []), action.model],
    model3DTakeoffItemsAdded: action.model.activeVersion?.isModelConverted === true ? true : undefined,
    modelConversionInProgress: action.model.activeVersion?.isModelConverted ? 100 : state.modelConversionInProgress,
  })),
  on(ModelsActions.addModelError, (state, action) => ({
    ...state,
    model3DTakeoffItemsAdded: false,
    modelConversionInProgress: undefined,
  })),
  on(ModelsActions.selectedModel, (state, action) => ({
    ...state,
    selectedConnectFileId: action.connectFileId,
  })),
  on(ModelsActions.resetModel3DTakeoffItemsAdded, (state) => ({
    ...state,
    model3DTakeoffItemsAdded: undefined,
  })),
  on(ModelsActions.deleteModels, (state, action) => ({
    ...state,
    isModelsOperationInProgress: true,
  })),
  on(ModelsActions.deleteModelsSuccess, (state, action) => ({
    ...state,
    modelsList: state.modelsList.filter((model) => !action.modelIds.includes(model.id)),
    isModelsOperationInProgress: false,
  })),
  on(ModelsActions.deleteModelsFailure, (state) => ({
    ...state,
    isModelsOperationInProgress: false,
  })),
  on(ModelsActions.updateModelsSuccess, (state, action) => {
    let updatedModelsList = [...state.modelsList];

    // Process each update request in the array
    action.update3DModelsRequest.forEach((updateRequest) => {
      updatedModelsList = updatedModelsList.map((model) =>
        model.id === updateRequest.id ? { ...model, [updateRequest.fieldName]: updateRequest.updatedValue } : model
      );
    });

    return {
      ...state,
      modelsList: updatedModelsList,
    };
  }),
  on(ModelsActions.updateModelFieldSuccess, (state, action) => {
    const { modelId, fieldName, updatedValue, versionNumber } = action.request;
    return {
      ...state,
      modelsList: state.modelsList.map((model) => {
        if (model.id !== modelId) return model;

        const isActiveVersion = model.activeVersion?.versionNumber === versionNumber;
        return {
          ...model,
          activeVersion: isActiveVersion
            ? { ...model.activeVersion, [fieldName]: updatedValue }
            : model.activeVersion,
          versions: model.versions.map((v) =>
            v.versionNumber === versionNumber ? { ...v, [fieldName]: updatedValue } : v
          ),
        };
      }),
    };
  }),
  on(ModelsActions.handleModelConversionSuccess, (state, action) => ({
    ...state,
    model3DTakeoffItemsAdded: true,
    isModelsOperationInProgress: false,
    modelConversionInProgress: undefined,
  })),
  on(ModelsActions.addModelVersion, (state, action) => ({
    ...state,
    model3DTakeoffItemsAdded: undefined,
    modelConversionInProgress: 0,
  })),
  on(ModelsActions.addModelVersionSuccess, (state, action) => ({
    ...state,
    modelsList: state.modelsList.map((model) => (model.id === action.model.id ? action.model : model)),
    model3DTakeoffItemsAdded: action.model.activeVersion?.isModelConverted === true ? true : undefined,
    modelConversionInProgress: action.model.activeVersion?.isModelConverted ? 100 : state.modelConversionInProgress,
  })),
  on(ModelsActions.addModelVersionError, (state) => ({
    ...state,
    model3DTakeoffItemsAdded: false,
    modelConversionInProgress: undefined,
  })),
  on(ModelsActions.updateModelConversionInProgress, (state, action) => ({
    ...state,
    modelConversionInProgress: action.percentage,
  })),
  on(ModelsActions.checkVersionAvailability, (state, action) => {
    const tcVersionsByModelId = new Map(action.fileVersions.map((fv) => [fv.modelId, fv.tcVersions]));

    return {
      ...state,
      modelsList: state.modelsList.map((model) => {
        const tcVersions = tcVersionsByModelId.get(model.id);
        if (!tcVersions?.length) return { ...model, newestAvailableVersion: null };

        const latestTcVersion = tcVersions.reduce((latest, curr) => (curr.revision > latest.revision ? curr : latest));
        const latestVersionAvailableInList = [model.activeVersion, ...(model.versions || [])].some(
          (v) => v.connectVersionId === latestTcVersion.versionId
        );

        // If user already has the latest version, no update needed - skip base version computation
        if (latestVersionAvailableInList) {
          return {
            ...model,
            newestAvailableVersion: null,
            baseVersionDetails: null,
          };
        }

        // Update is available - compute base version for the update dialog
        const baseVersion = model.versions?.length
          ? model.versions.reduce((min, v) => (v.versionNumber < min.versionNumber ? v : min))
          : model.activeVersion;

        const baseTcVersion = tcVersions.find((v) => v.versionId === baseVersion.connectVersionId);

        return {
          ...model,
          newestAvailableVersion: latestTcVersion,
          baseVersionDetails: baseTcVersion || null,
        };
      }),
    };
  })
);

// // If you want to combine reducers, export a root reducer function instead:
export function rootModelsReducer(state: ModelsState | undefined, action: any): ModelsState {
  // Apply orchestrator reducer to the orchestrator slice
  const intermediateState = partialModelsReducer(state, action);
  return {
    ...intermediateState,
    modelsOrchestratorState: modelsOrchestratorReducer(intermediateState.modelsOrchestratorState, action),
  };
}

export const modelsReducer = rootModelsReducer;
