import { Model } from '@hcworkspace/livecount/models/model';
import { Action, createAction, props } from '@ngrx/store';

export enum ModelsActionTypes {
  LoadModels = '[Models] Load Models',
  ModelsLoaded = '[Models] Models Loaded',
}
export const loadModels = createAction(ModelsActionTypes.LoadModels, props<{ payload: string}>());
export const modelsLoaded = createAction(ModelsActionTypes.ModelsLoaded,props<{payload: Model[]}>());

