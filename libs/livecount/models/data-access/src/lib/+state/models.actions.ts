import { Model3D, PsetParams } from '@hcworkspace/livecount/models/model';
import { Action, createAction, props } from '@ngrx/store';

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
  AddOrUpdateModel = '[Models] Add or Update Model',
  AddOrUpdateModelSuccess = '[Models] Add or Update Model Success',
  AddOrUpdateModelError = '[Models] Add or Update Model Error',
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
export const addOrUpdateModel = createAction(ModelsActionTypes.AddOrUpdateModel, props<{ model: Model3D }>());
export const addOrUpdateModelSuccess = createAction(ModelsActionTypes.AddOrUpdateModelSuccess, props<{ model: Model3D }>());
export const addOrUpdateModelError = createAction(ModelsActionTypes.AddOrUpdateModelError, props<{ error: any }>());
