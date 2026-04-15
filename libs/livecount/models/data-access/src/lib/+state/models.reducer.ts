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
  /** Tracks the model ID being versioned for failure-handling differentiation. */
  versioningModelId?: string;
}
export const initialState: ModelsState = {
  modelsList: [],
  modelsLoaded: false,
  modelsLoadError: undefined,
  selectedConnectFileId: undefined,
  isModelsOperationInProgress: false,
  model3DTakeoffItemsAdded: undefined,
  modelConversionInProgress: undefined,
  versioningModelId: undefined,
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
  on(ModelsActions.updateJobModelFileDownloadUrl, (state, action) => ({
    ...state,
    modelsList: state.modelsList.map((model) =>
      model.id === action.jobModelId
        ? {
            ...model,
            activeVersion: {
              ...model.activeVersion,
              fileDownloadUrl: action.downloadUrl,
              isModelConverted: true,
            },
          }
        : model
    ),
    model3DTakeoffItemsAdded: true,
    isModelsOperationInProgress: false,
    modelConversionInProgress: undefined,
    versioningModelId: state.versioningModelId === action.jobModelId ? undefined : state.versioningModelId,
  })),
  on(ModelsActions.addModelVersion, (state, action) => ({
    ...state,
    model3DTakeoffItemsAdded: undefined,
    modelConversionInProgress: 0,
    versioningModelId: action.details.modelId,
  })),
  on(ModelsActions.addModelVersionSuccess, (state, action) => ({
    ...state,
    modelsList: state.modelsList.map((model) =>
      model.id === action.model.id ? action.model : model
    ),
    model3DTakeoffItemsAdded: action.model.activeVersion?.isModelConverted === true ? true : undefined,
    modelConversionInProgress: action.model.activeVersion?.isModelConverted ? 100 : state.modelConversionInProgress,
    versioningModelId: action.model.activeVersion?.isModelConverted === true ? undefined : state.versioningModelId,
  })),
  on(ModelsActions.addModelVersionError, (state) => ({
    ...state,
    model3DTakeoffItemsAdded: false,
    modelConversionInProgress: undefined,
    versioningModelId: undefined,
  })),
  on(ModelsActions.handleModelConversionFailure, (state, action) => {
    const isVersioning = state.versioningModelId === action.jobModelId;
    return {
      ...state,
      isModelsOperationInProgress: false,
      // For version-add failures, keep the model (backend reverts the failed version).
      // For new model failures, remove it from the list.
      modelsList: isVersioning
        ? state.modelsList
        : state.modelsList.filter((model) => model.id !== action.jobModelId),
      model3DTakeoffItemsAdded: false,
      modelConversionInProgress: undefined,
      versioningModelId: isVersioning ? undefined : state.versioningModelId,
    };
  }),
  on(ModelsActions.updateModelConversionInProgress, (state, action) => ({
    ...state,
    modelConversionInProgress: action.percentage,
  })),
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
