import {
  AddModelDetails,
  Model3D,
  Update3DModelRequest,
  UpdateModelActiveVersionFieldRequest,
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
  updateModelActiveVersionField = '[Models] Update Model Active Version Field',
  updateModelActiveVersionFieldSuccess = '[Models] Update Model Active Version Field Success',
  updateModelActiveVersionFieldError = '[Models] Update Model Active Version Field Error',
  selectedModel = '[Models] Selected Model',
  resetModel3DTakeoffItemsAdded = '[Models] Reset Model 3D Takeoff Items Added',
  handleModelConversionFailure = '[Models] Handle Model Conversion Failure',
  deleteModels = '[Models] Delete Models',
  deleteModelsSuccess = '[Models] Delete Models Success',
  deleteModelsFailure = '[Models] Delete Models Failure',
  createDeleteModelsSignalRConnection = '[Models] Create Delete Models SignalR Connection',
  disconnectDeleteModelsSignalR = '[Models] Disconnect Delete Models SignalR',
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
export const updateModelActiveVersionField = createAction(
  ModelsActionTypes.updateModelActiveVersionField,
  props<{ request: UpdateModelActiveVersionFieldRequest }>()
);
export const updateModelActiveVersionFieldSuccess = createAction(
  ModelsActionTypes.updateModelActiveVersionFieldSuccess,
  props<{ request: UpdateModelActiveVersionFieldRequest }>()
);
export const updateModelActiveVersionFieldError = createAction(
  ModelsActionTypes.updateModelActiveVersionFieldError,
  props<{ error: any }>()
);
export const selectedModel = createAction(ModelsActionTypes.selectedModel, props<{ connectFileId: string }>());
export const resetModel3DTakeoffItemsAdded = createAction(ModelsActionTypes.resetModel3DTakeoffItemsAdded);
export const deleteModels = createAction(ModelsActionTypes.deleteModels, props<{ modelIds: string[] }>());
export const deleteModelsSuccess = createAction(ModelsActionTypes.deleteModelsSuccess, props<{ modelIds: string[] }>());
export const deleteModelsFailure = createAction(ModelsActionTypes.deleteModelsFailure, props<{ error: any }>());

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
