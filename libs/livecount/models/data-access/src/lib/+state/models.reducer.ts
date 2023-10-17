import { createReducer, on } from '@ngrx/store';
import * as ModelsActions from './models.actions';
import { Model3D } from '@hcworkspace/livecount/models/model';

export const MODELS_FEATURE_KEY = 'models';

export interface ModelsState {
  modelsList: Model3D[];
  modelsLoaded: boolean;
  modelsLoadError?: any;
  psetLibraryCreated: boolean;
  psetDefinitionCreated: boolean;
  selectedConnectFileId?: string;
}
export const initialState: ModelsState = {
  modelsList: [],
  modelsLoaded: false,
  modelsLoadError: undefined,
  psetLibraryCreated: false,
  psetDefinitionCreated: false,
  selectedConnectFileId: undefined,
};

export const modelsReducer = createReducer<ModelsState>(
  initialState,
  on(ModelsActions.loadModels, (state, action) => {
    const previousEstimateId = state.modelsList[0]?.estimateId;
    
    return {
      ...state,
      modelsList: [],
      modelsLoaded: false,
      modelsLoadError: undefined,
      selectedConnectFileId: action.psetParams.estimateId !== previousEstimateId ? undefined : state.selectedConnectFileId,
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
  on(ModelsActions.createLibrary, (state, action) => ({
    ...state,
    psetLibraryCreated: false,
  })),
  on(ModelsActions.createLibrarySuccess, (state, action) => ({
    ...state,
    psetLibraryCreated: true,
  })),
  on(ModelsActions.createDefinition, (state, action) => ({
    ...state,
    psetDefinitionCreated: false,
  })),
  on(ModelsActions.createDefinitionSuccess, (state, action) => ({
    ...state,
    psetDefinitionCreated: true,
  })),
  on(ModelsActions.addModelSuccess, (state, action) => ({
    ...state,
    modelsList: [...state.modelsList, action.model],
  })),
  on(ModelsActions.selectedModel, (state, action) => ({
    ...state,
    selectedConnectFileId: action.connectFileId,
  })),
  on(ModelsActions.clearSelectedModel, (state, action) => ({
    ...state,
    selectedConnectFileId: undefined,
  })),
  on(ModelsActions.deleteModelSuccess, (state, action) => ({
    ...state,
    modelsList: state.modelsList.filter((model) => model.id !== action.modelId),
  })),
);
