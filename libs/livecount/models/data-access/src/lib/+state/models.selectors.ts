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
const getModel3DTakeoffItemsAdding = createSelector(
  getModelsState,
  (state: ModelsState) => state.model3DTakeoffItemsAdding
);
const getModel3DProperties = createSelector(getModelsState, (state: ModelsState) => state.properties);
const getTemplates = createSelector(getModelsState, (state: ModelsState) => state.templates);
const getTemplatesLoaded = createSelector(getModelsState, (state: ModelsState) => state.templatesLoaded);
const getConnectModelsDataDownloaded = createSelector(
  getModelsState,
  (state: ModelsState) => state.connectModelsDataDownloaded
);
const getAllModelMetadata = createSelector(getModelsState, (state: ModelsState) => state.allModelMetadata);
const getAllModelMetadataLoaded = createSelector(getModelsState, (state: ModelsState) => state.allModelMetadataLoaded);

export const ModelsQuery = {
  getAllModels,
  getModelsLoaded,
  getModelsLoadError,
  getSelectedConnectFileId,
  getModel3DTakeoffItemsAdded,
  getModel3DTakeoffItemsAdding,
  getModel3DProperties,
  getTemplates,
  getTemplatesLoaded,
  getConnectModelsDataDownloaded,
  getAllModelMetadata,
  getAllModelMetadataLoaded,
};
