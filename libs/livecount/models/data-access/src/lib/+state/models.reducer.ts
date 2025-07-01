import { createReducer, on } from '@ngrx/store';
import * as ModelsActions from './models.actions';
import { Model3D, PropertyInfo, Template } from '@hcworkspace/livecount/models/model';

export const MODELS_FEATURE_KEY = 'models';
export const MODELS_TEMPLATE_APP_SETTING_KEY = 'ModelTemplates';

export interface ModelsState {
  modelsList: Model3D[];
  modelsLoaded: boolean;
  modelsLoadError?: any;
  selectedConnectFileId?: string;
  model3DTakeoffItemsAdding?: boolean;
  model3DTakeoffItemsAdded?: boolean;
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
    modelsList: [...(state.modelsList ?? []), action.model],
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
    templates: state.templates.map((template) => (template.id === action.template.id ? action.template : template)),
  })),
  on(ModelsActions.getAllTemplates, (state) => ({
    ...state,
    templatesLoaded: false,
  })),
  on(ModelsActions.getAllTemplatesSuccess, (state, action) => ({
    ...state,
    templates: action.templates,
    templatesLoaded: true,
  }))
);
