import { createReducer, on } from '@ngrx/store';
import * as ModelsActions from './models.actions';
import { ColumnOptions, Model3D, PropertyInfo } from '@hcworkspace/livecount/models/model';

export const MODELS_FEATURE_KEY = 'models';

export interface ModelsState {
  modelsList: Model3D[];
  modelsLoaded: boolean;
  modelsLoadError?: any;
  selectedConnectFileId?: string;
  model3DTakeoffItemsAdding?: boolean;
  model3DTakeoffItemsAdded?: boolean;
  properties: PropertyInfo[];
  columnOptions: ColumnOptions;
}
export const initialState: ModelsState = {
  modelsList: [],
  modelsLoaded: false,
  modelsLoadError: undefined,
  selectedConnectFileId: undefined,
  model3DTakeoffItemsAdding: false,
  model3DTakeoffItemsAdded: undefined,
  properties: undefined,
  columnOptions: undefined,
};

export const modelsReducer = createReducer<ModelsState>(
  initialState,
  on(ModelsActions.loadModels, (state, action) => {
    return {
      ...state,
      modelsList: [],
      modelsLoaded: false,
      modelsLoadError: undefined,
      model3DTakeoffItemsAdded: undefined,
      model3DTakeoffItemsAdding: false,
      selectedConnectFileId: state.selectedConnectFileId,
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
    model3DTakeoffItemsAdding: true,
    modelsList: [...state.modelsList, action.model],
  })),
  on(ModelsActions.addModelSuccess, (state, action) => ({
    ...state,
    model3DTakeoffItemsAdded: action.isSuccess,
    model3DTakeoffItemsAdding: false,
  })),
  on(ModelsActions.addModelError, (state, action) => ({
    ...state,
    model3DTakeoffItemsAdded: false,
    model3DTakeoffItemsAdding: false,
  })),
  on(ModelsActions.selectedModel, (state, action) => ({
    ...state,
    selectedConnectFileId: action.connectFileId,
  })),
  on(ModelsActions.resetModel3DTakeoffItemsAdded, (state) => ({
    ...state,
    model3DTakeoffItemsAdded: undefined,
  })),
  on(ModelsActions.deleteModelSuccess, (state, action) => ({
    ...state,
    modelsList: state.modelsList.filter((model) => model.id !== action.modelId),
  })),
  on(ModelsActions.updateModelSuccess, (state, action) => {
    const updatedModelsList = state.modelsList.filter((model) => model.id !== action.model.id);
    return {
      ...state,
      modelsList: [...updatedModelsList, action.model],
    };
  }),
  on(ModelsActions.loadModelProperties, (state, action) => {
    return {
      ...state,
      properties: undefined,
    };
  }),
  on(ModelsActions.modelPropertiesLoaded, (state, action) => ({
    ...state,
    properties: action.properties,
  })),
  on(ModelsActions.loadColumnOptions, (state, action) => {
    return {
      ...state,
      columnOptions: undefined,
    };
  }),
  on(ModelsActions.columnOptionsLoaded, (state, action) => ({
    ...state,
    columnOptions: action.columnOptions,
  }))
);
