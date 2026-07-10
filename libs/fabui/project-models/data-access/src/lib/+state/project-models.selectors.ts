import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PROJECT_MODELS_FEATURE_KEY, ProjectModelsState } from './project-models.reducer';

const getProjectModelsState = createFeatureSelector<ProjectModelsState>(PROJECT_MODELS_FEATURE_KEY);

const getModels = createSelector(getProjectModelsState, (state) => state.models);
const getLoading = createSelector(getProjectModelsState, (state) => state.loading);
const getError = createSelector(getProjectModelsState, (state) => state.error);
const getSnapshotSuccess = createSelector(getProjectModelsState, (state) => state.snapshotSuccess);
const getIngestSuccess = createSelector(getProjectModelsState, (state) => state.ingestSuccess);
const getPagination = createSelector(getProjectModelsState, (state) => state.pagination);
const getModelSyncState = createSelector(getProjectModelsState, (state) => state.modelSyncState);
const getModelSyncAddedCount = createSelector(getProjectModelsState, (state) => state.modelSyncAddedCount);
const getModelSyncDeletedCount = createSelector(getProjectModelsState, (state) => state.modelSyncDeletedCount);
const getModelSyncError = createSelector(getProjectModelsState, (state) => state.modelSyncError);

const selectModelById = (id: string) =>
  createSelector(getModels, (models) => models.find((m) => m.id === id));

const selectModelsByProject = (projectId: string) =>
  createSelector(getModels, (models) => models.filter((m) => m.projectId === projectId));

const selectIngestedModels = createSelector(getModels, (models) => models.filter((m) => m.ingested));

const selectOutdatedModels = createSelector(getModels, (models) => models.filter((m) => m.outdated));

export const projectModelsQuery = {
  getModels,
  getLoading,
  getError,
  getSnapshotSuccess,
  getIngestSuccess,
  getPagination,
  getModelSyncState,
  getModelSyncAddedCount,
  getModelSyncDeletedCount,
  getModelSyncError,
  selectModelById,
  selectModelsByProject,
  selectIngestedModels,
  selectOutdatedModels,
};
