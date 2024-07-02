import { AddModelDetails, Model3D, PsetParams, ColumnOptions, PropertyInfo } from '@hcworkspace/livecount/models/model';
import { createAction, props } from '@ngrx/store';

export enum ModelsActionTypes {
  LoadModels = '[Models] Load Models',
  ModelsLoaded = '[Models] Models Loaded',
  ModelsLoadError = '[Models] Models Load Error',
  CreateLibrary = '[Models] Create Library',
  CreateLibrarySuccess = '[Models] Create Library Success',
  CreateLibraryError = '[Models] Create Library Error',
  CreateDefinition = '[Models] Create Definition',
  CreateDefinitionSuccess = '[Models] Create Definition Success',
  CreateDefinitionError = '[Models] Create Definition Error',
  addModel = '[Models] Add Model',
  addModelSuccess = '[Models] Add Model Success',
  addModelError = '[Models] Add Model Error',
  updateModel = '[Models] Update Model',
  updateModelSuccess = '[Models] Update Model Success',
  updateModelError = '[Models] Update Model Error',
  selectedModel = '[Models] Selected Model',
  clearSelectedModel = '[Models] Clear Selected Model',
  deleteModel = '[Models] Delete Model',
  deleteModelSuccess = '[Models] Delete Model Success',
  deleteModelError = '[Models] Delete Model Error',
  add3DModelTakeoffItemsSuccess = '[Models] Add 3D Model Takeoff Items Success',
  add3DModelTakeoffItemsError = '[Models] Add 3D Model Takeoff Items Error',
  LoadModelProperties = '[Models] Load Model Properties',
  ModelPropertiesLoaded = '[Models] Model Properties Loaded',
  LoadColumnOptions = '[Models] Load Column Options',
  ColumnOptionsLoaded = '[Models] Column Options Loaded',
}
export const loadModels = createAction(ModelsActionTypes.LoadModels, props<{ psetParams: PsetParams }>());
export const modelsLoaded = createAction(ModelsActionTypes.ModelsLoaded, props<{ models: Model3D[] }>());
export const modelsLoadError = createAction(ModelsActionTypes.ModelsLoadError, props<{ error: any }>());
export const createLibrary = createAction(ModelsActionTypes.CreateLibrary, props<{ psetParams: PsetParams }>());
export const createLibrarySuccess = createAction(
  ModelsActionTypes.CreateLibrarySuccess,
  props<{ psetParams: PsetParams }>()
);
export const createLibraryError = createAction(ModelsActionTypes.CreateLibraryError, props<{ error: any }>());
export const createDefinition = createAction(ModelsActionTypes.CreateDefinition, props<{ psetParams: PsetParams }>());
export const createDefinitionSuccess = createAction(
  ModelsActionTypes.CreateDefinitionSuccess,
  props<{ psetParams: PsetParams }>()
);
export const createDefinitionError = createAction(ModelsActionTypes.CreateDefinitionError, props<{ error: any }>());
export const addModel = createAction(ModelsActionTypes.addModel, props<{ model: AddModelDetails }>());
export const addModelSuccess = createAction(ModelsActionTypes.addModelSuccess, props<{ model: AddModelDetails }>());
export const addModelError = createAction(ModelsActionTypes.addModelError, props<{ error: any }>());
export const updateModel = createAction(ModelsActionTypes.updateModel, props<{ model: Model3D }>());
export const updateModelSuccess = createAction(ModelsActionTypes.updateModelSuccess, props<{ model: Model3D }>());
export const updateModelError = createAction(ModelsActionTypes.updateModelError, props<{ error: any }>());
export const selectedModel = createAction(ModelsActionTypes.selectedModel, props<{ connectFileId: string }>());
export const clearSelectedModel = createAction(ModelsActionTypes.clearSelectedModel);
export const deleteModel = createAction(ModelsActionTypes.deleteModel, props<{ model: Model3D }>());
export const deleteModelSuccess = createAction(ModelsActionTypes.deleteModelSuccess, props<{ modelId: string }>());
export const deleteModelError = createAction(ModelsActionTypes.deleteModelError, props<{ error: any }>());
export const add3DModelTakeoffItemsSuccess = createAction(
  ModelsActionTypes.add3DModelTakeoffItemsSuccess,
  props<{ isSuccess: boolean }>()
);
export const add3DModelTakeoffItemsError = createAction(
  ModelsActionTypes.add3DModelTakeoffItemsError,
  props<{ error: any }>()
);
export const loadModelProperties = createAction(ModelsActionTypes.LoadModelProperties, props<{ modelId: string }>());
export const modelPropertiesLoaded = createAction(
  ModelsActionTypes.ModelPropertiesLoaded,
  props<{ properties: PropertyInfo[] }>()
);

export const loadColumnOptions = createAction(ModelsActionTypes.LoadColumnOptions, props<{ estimateId: string }>());
export const columnOptionsLoaded = createAction(
  ModelsActionTypes.ColumnOptionsLoaded,
  props<{ columnOptions: ColumnOptions }>()
);
