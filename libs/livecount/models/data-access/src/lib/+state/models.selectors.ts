import { createFeatureSelector, createSelector } from '@ngrx/store';
import { MODELS_FEATURE_KEY, ModelsState } from './models.reducer';

const getModelsState = createFeatureSelector<ModelsState>(MODELS_FEATURE_KEY);

const getAllModels = createSelector(getModelsState, (state: ModelsState) => state.modelsList);
const getModelsLoaded = createSelector(getModelsState, (state: ModelsState) => state.modelsLoaded);
const getModelsLoadError = createSelector(getModelsState, (state: ModelsState) => state.modelsLoadError);
const getSelectedConnectFileId = createSelector(getModelsState, (state: ModelsState) => state.selectedConnectFileId);
const getModel3DTakeoffItemsAdded = createSelector(
  getModelsState,
  (state: ModelsState) => state.model3DTakeoffItemsAdded
);
const getIsModelsOperationInProgress = createSelector(
  getModelsState,
  (state: ModelsState) => state.isModelsOperationInProgress
);
const getModelConversionInProgress = createSelector(
  getModelsState,
  (state: ModelsState) => state.modelConversionInProgress
);
const getVersioningModelId = createSelector(
  getModelsState,
  (state: ModelsState) => state.versioningModelId
);
export const getModelOrchestratorState = createSelector(
  getModelsState,
  (state) => state.modelsOrchestratorState
);

export const ModelsQuery = {
  getAllModels,
  getModelsLoaded,
  getModelsLoadError,
  getSelectedConnectFileId,
  getModel3DTakeoffItemsAdded,
  getIsModelsOperationInProgress,
  getModelOrchestratorState,
  getModelConversionInProgress,
  getVersioningModelId,
};
