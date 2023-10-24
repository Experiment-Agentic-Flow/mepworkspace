import { createFeatureSelector, createSelector } from '@ngrx/store';
import { MODELS_FEATURE_KEY, ModelsState } from './models.reducer';

const getModelsState = createFeatureSelector<ModelsState>(MODELS_FEATURE_KEY);

const getAllModels = createSelector(getModelsState, (state: ModelsState) => state.modelsList);
const getModelsLoaded = createSelector(getModelsState, (state: ModelsState) => state.modelsLoaded);
const getModelsLoadError = createSelector(getModelsState, (state: ModelsState) => state.modelsLoadError);
const getSelectedConnectFileId = createSelector(getModelsState, (state: ModelsState) => state.selectedConnectFileId);
export const ModelsQuery = {
  getAllModels,
  getModelsLoaded,
  getModelsLoadError,
  getSelectedConnectFileId,
};
