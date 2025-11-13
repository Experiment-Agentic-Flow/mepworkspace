import { createReducer, on } from '@ngrx/store';
import * as ModelsActions from './models.actions';
import { Model3D, PropertyInfo, Template } from '@hcworkspace/livecount/models/model';
import {
  modelsOrchestratorInitialState,
  modelsOrchestratorReducer,
  ModelsOrchestratorState,
} from './models-orchestrator/models-orchestrator.reducer';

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
  modelsOrchestratorState: ModelsOrchestratorState;
  isModelDeleted: boolean;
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
  modelsOrchestratorState: modelsOrchestratorInitialState,
  isModelDeleted: undefined
};

export const partialModelsReducer = createReducer<ModelsState>(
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
    model3DTakeoffItemsAdding: true,
  })),
  on(ModelsActions.addModelSuccess, (state, action) => ({
    ...state,
    modelsList: [...(state.modelsList ?? []), action.model],
    model3DTakeoffItemsAdded: action.model.isModelConverted === true ? true : undefined,
    model3DTakeoffItemsAdding: !action.model.isModelConverted,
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
    isModelDeleted: true,
    modelsList: state.modelsList.filter((model) => !action.modelIds.includes(model.id)),
  })),
  on(ModelsActions.deleteModelError, (state, action) => ({
    ...state,
    isModelDeleted: false,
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
  })),
  on(ModelsActions.updateJobModelFileDownloadUrl, (state, action) => ({
    ...state,
    modelsList: state.modelsList.map((model) =>
      model.id === action.jobModelId ? { ...model, fileDownloadUrl: action.downloadUrl } : model
    ),
    model3DTakeoffItemsAdded: true,
    model3DTakeoffItemsAdding: false,
  })),
  on(ModelsActions.handleModelConversionFailure, (state, action) => ({
    ...state,
    model3DTakeoffItemsAdding: false,
    modelsList: state.modelsList.filter((model) => model.id !== action.jobModelId),
    model3DTakeoffItemsAdded: false
  }))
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
