import { Model } from '@hcworkspace/livecount/models/model';
import { Action, createAction, props } from '@ngrx/store';

export enum ModelsActionTypes {
  LoadModels = '[Models] Load Models',
  ModelsLoaded = '[Models] Models Loaded',
  ModelsLoadError = '[Models] Models Load Error',
}
export const loadModels = createAction(ModelsActionTypes.LoadModels, props<{ estimateId: string }>());
export const modelsLoaded = createAction(ModelsActionTypes.ModelsLoaded, props<{ models: Model[] }>());
export const modelsLoadError = createAction(ModelsActionTypes.ModelsLoadError, props<{ error: any }>());
