import {
  AddModelDetails,
  Model3D,
  PropertyInfo,
  Update3DModelRequest,
  Template,
  ModelMetadata,
} from '@hcworkspace/livecount/models/model';
import { createAction, props } from '@ngrx/store';

export enum ModelsActionTypes {
  LoadModels = '[Models] Load Models',
  ModelsLoaded = '[Models] Models Loaded',
  ModelsLoadError = '[Models] Models Load Error',
  addModel = '[Models] Add Model',
  addModelSuccess = '[Models] Add Model Success',
  addModelError = '[Models] Add Model Error',
  updateModel = '[Models] Update Model',
  updateModelSuccess = '[Models] Update Model Success',
  updateModelError = '[Models] Update Model Error',
  selectedModel = '[Models] Selected Model',
  resetModel3DTakeoffItemsAdded = '[Models] Reset Model 3D Takeoff Items Added',
  deleteModel = '[Models] Delete Model',
  deleteModelSuccess = '[Models] Delete Model Success',
  deleteModelError = '[Models] Delete Model Error',
  LoadModelProperties = '[Models] Load Model Properties',
  ModelPropertiesLoaded = '[Models] Model Properties Loaded',
  saveTemplate = '[Models] Save Template',
  saveTemplateSuccess = '[Models] Save Template Success',
  saveTemplateFailure = '[Models] Save Template Failure',
  deleteTemplate = '[Models] Delete Template',
  deleteTemplateSuccess = '[Models] Delete Template Success',
  deleteTemplateFailure = '[Models] Delete Template Failure',
  updateTemplate = '[Models] Update Template',
  updateTemplateSuccess = '[Models] Update Template Success',
  updateTemplateFailure = '[Models] Update Template Failure',
  getAllTemplates = '[Models] Get All Templates',
  getAllTemplatesSuccess = '[Models] Get All Templates Success',
  getAllModelMetadataForAnEstimate = '[Models] Get All Model Metadata For An Estimate',
  getAllModelMetadataForAnEstimateSuccess = '[Models] Get All Model Metadata For An Estimate Success',
  getAllModelMetadataForAnEstimateFailure = '[Models] Get All Model Metadata For An Estimate Failure',
  downloadConnectModelsForAnEstimate = '[Models] Download Connect Models For An Estimate',
  downloadConnectModelsSuccess = '[Models] Download Connect Models Success',
  downloadConnectModelsFailure = '[Models] Download Connect Models Failure',
}
export const loadModels = createAction(ModelsActionTypes.LoadModels, props<{ estimateId: string }>());
export const modelsLoaded = createAction(ModelsActionTypes.ModelsLoaded, props<{ models: Model3D[] }>());
export const modelsLoadError = createAction(ModelsActionTypes.ModelsLoadError, props<{ error: any }>());
export const addModel = createAction(ModelsActionTypes.addModel, props<{ model: AddModelDetails }>());
export const addModelSuccess = createAction(
  ModelsActionTypes.addModelSuccess,
  props<{ isSuccess: boolean; model: AddModelDetails }>()
);
export const addModelError = createAction(ModelsActionTypes.addModelError, props<{ error: any }>());
export const updateModel = createAction(
  ModelsActionTypes.updateModel,
  props<{ update3DModelRequest: Update3DModelRequest }>()
);
export const updateModelSuccess = createAction(
  ModelsActionTypes.updateModelSuccess,
  props<{ update3DModelRequest: Update3DModelRequest }>()
);
export const updateModelError = createAction(ModelsActionTypes.updateModelError, props<{ error: any }>());
export const selectedModel = createAction(ModelsActionTypes.selectedModel, props<{ connectFileId: string }>());
export const resetModel3DTakeoffItemsAdded = createAction(ModelsActionTypes.resetModel3DTakeoffItemsAdded);
export const deleteModel = createAction(ModelsActionTypes.deleteModel, props<{ model: Model3D }>());
export const deleteModelSuccess = createAction(ModelsActionTypes.deleteModelSuccess, props<{ modelId: string }>());
export const deleteModelError = createAction(ModelsActionTypes.deleteModelError, props<{ error: any }>());
export const loadModelProperties = createAction(ModelsActionTypes.LoadModelProperties, props<{ modelId: string }>());
export const modelPropertiesLoaded = createAction(
  ModelsActionTypes.ModelPropertiesLoaded,
  props<{ properties: PropertyInfo[] }>()
);
export const saveTemplate = createAction(ModelsActionTypes.saveTemplate, props<{ template: Template }>());
export const saveTemplateSuccess = createAction(ModelsActionTypes.saveTemplateSuccess, props<{ template: Template }>());
export const saveTemplateFailure = createAction(ModelsActionTypes.saveTemplateFailure, props<{ template: Template }>());
export const deleteTemplate = createAction(ModelsActionTypes.deleteTemplate, props<{ template: Template }>());
export const deleteTemplateSuccess = createAction(
  ModelsActionTypes.deleteTemplateSuccess,
  props<{ template: Template }>()
);
export const deleteTemplateFailure = createAction(
  ModelsActionTypes.deleteTemplateFailure,
  props<{ template: Template }>()
);
export const updateTemplate = createAction(ModelsActionTypes.updateTemplate, props<{ template: Template }>());
export const updateTemplateSuccess = createAction(
  ModelsActionTypes.updateTemplateSuccess,
  props<{ template: Template }>()
);
export const updateTemplateFailure = createAction(
  ModelsActionTypes.updateTemplateFailure,
  props<{ template: Template }>()
);
export const getAllTemplates = createAction(ModelsActionTypes.getAllTemplates);
export const getAllTemplatesSuccess = createAction(
  ModelsActionTypes.getAllTemplatesSuccess,
  props<{ templates: Template[] }>()
);
export const getAllModelMetadataForAnEstimate = createAction(
  ModelsActionTypes.getAllModelMetadataForAnEstimate,
  props<{ estimateId: string }>()
);
export const getAllModelMetadataForAnEstimateSuccess = createAction(
  ModelsActionTypes.getAllModelMetadataForAnEstimateSuccess,
  props<{ allModelMetadata: ModelMetadata[] }>()
);
export const getAllModelMetadataForAnEstimateFailure = createAction(
  ModelsActionTypes.getAllModelMetadataForAnEstimateFailure,
  props<{ error: any }>()
);
export const downloadConnectModelsForAnEstimate = createAction(
  ModelsActionTypes.downloadConnectModelsForAnEstimate,
  props<{ estimateId: string }>()
);
export const downloadConnectModelsSuccess = createAction(
  ModelsActionTypes.downloadConnectModelsSuccess,
  props<{ result: boolean }>()
);

export const downloadConnectModelsFailure = createAction(
  ModelsActionTypes.downloadConnectModelsFailure,
  props<{ error: any }>()
);
