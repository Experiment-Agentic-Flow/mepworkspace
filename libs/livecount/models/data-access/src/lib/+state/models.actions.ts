import {
  AddModelDetails,
  Model3D,
  PropertyInfo,
  Update3DModelRequest,
  Template,
} from '@hcworkspace/livecount/models/model';
import { createAction, props } from '@ngrx/store';

export enum ModelsActionTypes {
  LoadModels = '[Models] Load Models',
  ModelsLoaded = '[Models] Models Loaded',
  ModelsLoadError = '[Models] Models Load Error',
  addModel = '[Models] Add Model',
  addModelSuccess = '[Models] Add Model Success',
  addModelError = '[Models] Add Model Error',
  updateModels = '[Models] Update Models',
  updateModelsSuccess = '[Models] Update Models Success',
  updateModelsError = '[Models] Update Models Error',
  selectedModel = '[Models] Selected Model',
  resetModel3DTakeoffItemsAdded = '[Models] Reset Model 3D Takeoff Items Added',
  handleModelConversionFailure = '[Models] Handle Model Conversion Failure',
  deleteModels = '[Models] Delete Models',
  deleteModelsSuccess = '[Models] Delete Models Success',
  deleteModelsFailure = '[Models] Delete Models Failure',
  createDeleteModelsSignalRConnection = '[Models] Create Delete Models SignalR Connection',
  disconnectDeleteModelsSignalR = '[Models] Disconnect Delete Models SignalR',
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
  updateJobModelFileDownloadUrl = '[Models] Update Job Model File Download URL',
  updateModelConversionInProgress = '[Models] Update Model Conversion In Progress',
}
export const loadModels = createAction(
  ModelsActionTypes.LoadModels,
  props<{ estimateId: string; includeFileDownloadURL: boolean }>()
);
export const modelsLoaded = createAction(ModelsActionTypes.ModelsLoaded, props<{ models: Model3D[] }>());
export const modelsLoadError = createAction(ModelsActionTypes.ModelsLoadError, props<{ error: any }>());
export const addModel = createAction(ModelsActionTypes.addModel, props<{ model: AddModelDetails }>());
export const addModelSuccess = createAction(
  ModelsActionTypes.addModelSuccess,
  props<{ isSuccess: boolean; model: Model3D }>()
);
export const addModelError = createAction(ModelsActionTypes.addModelError, props<{ error: any }>());
export const updateModels = createAction(
  ModelsActionTypes.updateModels,
  props<{ update3DModelsRequest: Update3DModelRequest[] }>()
);
export const updateModelsSuccess = createAction(
  ModelsActionTypes.updateModelsSuccess,
  props<{ update3DModelsRequest: Update3DModelRequest[] }>()
);
export const updateJobModelFileDownloadUrl = createAction(
  ModelsActionTypes.updateJobModelFileDownloadUrl,
  props<{ jobModelId: string; downloadUrl: string }>()
);
export const updateModelsError = createAction(ModelsActionTypes.updateModelsError, props<{ error: any }>());
export const selectedModel = createAction(ModelsActionTypes.selectedModel, props<{ connectFileId: string }>());
export const resetModel3DTakeoffItemsAdded = createAction(ModelsActionTypes.resetModel3DTakeoffItemsAdded);
export const deleteModels = createAction(ModelsActionTypes.deleteModels, props<{ modelIds: string[] }>());
export const deleteModelsSuccess = createAction(ModelsActionTypes.deleteModelsSuccess, props<{ modelIds: string[] }>());
export const deleteModelsFailure = createAction(ModelsActionTypes.deleteModelsFailure, props<{ error: any }>());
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

export const handleModelConversionFailure = createAction(
  ModelsActionTypes.handleModelConversionFailure,
  props<{ jobModelId: string }>()
);

export const updateModelConversionInProgress = createAction(
  ModelsActionTypes.updateModelConversionInProgress,
  props<{ percentage: number }>()
);


export const createDeleteModelsSignalRConnection = createAction(ModelsActionTypes.createDeleteModelsSignalRConnection);

export const disconnectDeleteModelsSignalR = createAction(ModelsActionTypes.disconnectDeleteModelsSignalR);
