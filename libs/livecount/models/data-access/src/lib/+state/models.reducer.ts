import { createReducer, on } from '@ngrx/store';
import * as ModelsActions from './models.actions';
import { Model3D, ModelMetadata, PropertyInfo, Template } from '@hcworkspace/livecount/models/model';

export const MODELS_FEATURE_KEY = 'models';
export const MODELS_TEMPLATE_APP_SETTING_KEY = 'ModelTemplates';

export interface ModelsState {
  modelsList: Model3D[];
  modelsLoaded: boolean;
  modelsLoadError?: any;
  selectedConnectFileId?: string;
  model3DTakeoffItemsAdding?: boolean;
  model3DTakeoffItemsAdded?: boolean;
  allModelMetadata: ModelMetadata[];
  allModelMetadataLoaded: boolean;
  connectModelsDataDownloaded?: boolean;
  connectModelsDataGroupingAndAggregationComplete?: boolean;
  properties: PropertyInfo[];
  templates: Template[];
  templatesLoaded?: boolean;
}
export const initialState: ModelsState = {
  modelsList: [],
  modelsLoaded: false,
  modelsLoadError: undefined,
  selectedConnectFileId: undefined,
  model3DTakeoffItemsAdding: false,
  model3DTakeoffItemsAdded: undefined,
  allModelMetadata: [],
  allModelMetadataLoaded: false,
  connectModelsDataDownloaded: false,
  connectModelsDataGroupingAndAggregationComplete: false,
  properties: undefined,
  templates: [],
  templatesLoaded: false,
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
  })),
  on(ModelsActions.addModelSuccess, (state, action) => ({
    ...state,
    modelsList: [...state.modelsList, action.model],
    model3DTakeoffItemsAdded: action.isSuccess,
    model3DTakeoffItemsAdding: false,
    allModelMetadata: undefined, // Reset the metadata when a new model is added
    allModelMetadataLoaded: false,
    connectModelsDataDownloaded: false,
    connectModelsDataGroupingAndAggregationComplete: false,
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
    // allModelMetadata can be updated to remove the deleted model's metadata
    // but in that case, we need to set both allModelMetadataLoaded and connectModelsDataDownloaded to true
    // which in turn will not trigger the getallModelMetadataForAnEstimate from the quantity-takeoff.resolver
    // even when the allModelMetadata is not at all loaded at least once for the estimate
    // so we are resetting the allModelMetadata and allModelMetadataLoaded to false
    // to ensure that the getallModelMetadataForAnEstimate is triggered again
    // and the metadata is fetched
    allModelMetadata: undefined, // Reset the metadata when a model is deleted
    allModelMetadataLoaded: false,
    connectModelsDataDownloaded: false,
    connectModelsDataGroupingAndAggregationComplete: false,
  })),
  on(ModelsActions.updateModelSuccess, (state, action) => {
    const updatedModelsList = state.modelsList.map((model) =>
      model.id === action.update3DModelRequest.id
        ? { ...model, [action.update3DModelRequest.fieldName]: action.update3DModelRequest.updatedValue }
        : model
    );
    return {
      ...state,
      modelsList: updatedModelsList,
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
  on(ModelsActions.saveTemplateSuccess, (state, action) => ({
    ...state,
    templates: [...state.templates, action.template],
  })),
  on(ModelsActions.deleteTemplateSuccess, (state, action) => ({
    ...state,
    templates: state.templates.filter((template) => template.id !== action.template.id),
  })),
  on(ModelsActions.updateTemplateSuccess, (state, action) => ({
    ...state,
    templates: state.templates.map((template) =>
      template.id === action.template.id ? action.template : template
    ),
  })),
  on(ModelsActions.getAllTemplates, (state) => ({
    ...state,
    templatesLoaded: false,
  })),
  on(ModelsActions.getAllTemplatesSuccess, (state, action) => ({
    ...state,
    templates: action.templates,
    templatesLoaded: true,
  })),
  on(ModelsActions.getAllModelMetadataForAnEstimateSuccess, (state, action) => ({
    ...state,
    allModelMetadata: action.allModelMetadata,
    allModelMetadataLoaded: true,
    connectModelsDataDownloaded: false, // Reset the flag when new metadata is loaded
    connectModelsDataGroupingAndAggregationComplete: false, // Reset the flag when new metadata is loaded
  })),
  on(ModelsActions.downloadConnectModelsSuccess, (state, action) => ({
    ...state,
    connectModelsDataDownloaded: action.result,
  }))
);
