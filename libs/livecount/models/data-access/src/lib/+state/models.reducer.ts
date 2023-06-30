import { createReducer, on } from '@ngrx/store';
import * as ModelsActions from './models.actions';
import { Model3D } from '@hcworkspace/livecount/models/model';

export const MODELS_FEATURE_KEY = 'models';

export interface ModelsState {
  modelsList: Model3D[];
  modelsLoaded: boolean;
  modelsLoadError?: any;
}
export const initialState: ModelsState = {
  modelsList: [],
  modelsLoaded: false,
  modelsLoadError: undefined,
};

export const modelsReducer = createReducer<ModelsState>(
  initialState,
  on(ModelsActions.loadModels, (state) => ({
    ...state,
    modelsList: [],
    modelsLoaded: false,
    modelsLoadError: undefined,
  })),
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
  }))
);
