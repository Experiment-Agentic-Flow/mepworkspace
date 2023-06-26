import { Model } from '@hcworkspace/livecount/models/model';
import { Action, createAction, props } from '@ngrx/store';

export enum ModelsActionTypes {
  // This action is dispatched by ngrx on boostrap
  EffectsInit = '@ngrx/effects/init',
  ModelsEffectsInit = '[Models] Init',
  LoadModels = '[Models] Load Models',
  ModelsLoaded = '[Models] Models Loaded',
}
export const ModelEffectsInit = createAction(ModelsActionTypes.ModelsEffectsInit);
export const loadModels = createAction(ModelsActionTypes.LoadModels, props<{ payload: string}>());
export const modelsLoaded = createAction(ModelsActionTypes.ModelsLoaded,props<{payload: Model[]}>());

