import {
  AddModelDetails,
  AddModelVersionDetails,
  ConnectFileVersion,
  Model3D,
  ModelVersionConfig,
  Update3DModelRequest,
  UpdateModelVersionFieldRequest,
} from '@hcworkspace/livecount/models/model';
import { createAction, props } from '@ngrx/store';

export enum ModelsActionTypes {
  LoadModels = '[Models] Load Models',
  ModelsLoaded = '[Models] Models Loaded',
  ModelsLoadError = '[Models] Models Load Error',
  VersionAvailabilityChecked = '[Models] Version Availability Checked',
  addModel = '[Models] Add Model',
  addModelSuccess = '[Models] Add Model Success',
  addModelError = '[Models] Add Model Error',
  updateModels = '[Models] Update Models',
  updateModelsSuccess = '[Models] Update Models Success',
  updateModelsError = '[Models] Update Models Error',
  updateModelVersionField = '[Models] Update Model Version Field',
  updateModelVersionFieldSuccess = '[Models] Update Model Version Field Success',
  updateModelVersionFieldError = '[Models] Update Model Version Field Error',
  selectedModel = '[Models] Selected Model',
  resetModel3DTakeoffItemsAdded = '[Models] Reset Model 3D Takeoff Items Added',
  handleModelConversionFailure = '[Models] Handle Model Conversion Failure',
  deleteModels = '[Models] Delete Models',
  deleteModelsSuccess = '[Models] Delete Models Success',
  deleteModelsFailure = '[Models] Delete Models Failure',
  createDeleteModelsSignalRConnection = '[Models] Create Delete Models SignalR Connection',
  disconnectDeleteModelsSignalR = '[Models] Disconnect Delete Models SignalR',
  handleModelConversionSuccess = '[Models] Handle Model Conversion Success',
  updateModelConversionInProgress = '[Models] Update Model Conversion In Progress',
  addModelVersion = '[Models] Add Model Version',
  addModelVersionSuccess = '[Models] Add Model Version Success',
  addModelVersionError = '[Models] Add Model Version Error',
}
export const loadModels = createAction(
  ModelsActionTypes.LoadModels,
  props<{ estimateId: string; includeFileDownloadURL: boolean; checkNewVersionAvailability: boolean }>()
);
export const modelsLoaded = createAction(ModelsActionTypes.ModelsLoaded, props<{ models: Model3D[] }>());
export const modelsLoadError = createAction(ModelsActionTypes.ModelsLoadError, props<{ error: any }>());
export const checkVersionAvailability = createAction(
  ModelsActionTypes.VersionAvailabilityChecked,
  props<{ fileVersions: { modelId: string; tcVersions: ConnectFileVersion[] }[] }>()
);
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
export const handleModelConversionSuccess = createAction(
  ModelsActionTypes.handleModelConversionSuccess,
  props<{ jobModelId: string }>()
);
export const updateModelsError = createAction(ModelsActionTypes.updateModelsError, props<{ error: any }>());
export const updateModelVersionField = createAction(
  ModelsActionTypes.updateModelVersionField,
  props<{ request: UpdateModelVersionFieldRequest }>()
);
export const updateModelVersionFieldSuccess = createAction(
  ModelsActionTypes.updateModelVersionFieldSuccess,
  props<{ modelId: string; version: ModelVersionConfig }>()
);
export const updateModelVersionFieldError = createAction(
  ModelsActionTypes.updateModelVersionFieldError,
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

export const addModelVersion = createAction(
  ModelsActionTypes.addModelVersion,
  props<{ details: AddModelVersionDetails }>()
);
export const addModelVersionSuccess = createAction(
  ModelsActionTypes.addModelVersionSuccess,
  props<{ model: Model3D }>()
);
export const addModelVersionError = createAction(
  ModelsActionTypes.addModelVersionError,
  props<{ error: any }>()
);

export const createDeleteModelsSignalRConnection = createAction(ModelsActionTypes.createDeleteModelsSignalRConnection);

export const disconnectDeleteModelsSignalR = createAction(ModelsActionTypes.disconnectDeleteModelsSignalR);
