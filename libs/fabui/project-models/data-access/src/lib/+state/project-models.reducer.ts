import { IModel, PaginationMetadata } from '@hcworkspace/fabui/project-models/models';
import { createReducer, on } from '@ngrx/store';
import * as ProjectModelsActions from './project-models.actions';

export const PROJECT_MODELS_FEATURE_KEY = 'fabuiProjectModels';
export type ModelSyncState = 'idle' | 'scanning' | 'scanned' | 'error';

export interface ProjectModelsState {
  models: IModel[];
  loading: boolean;
  error: string | null;
  snapshotSuccess: boolean;
  ingestSuccess: boolean;
  pagination: PaginationMetadata;
  activeSyncProjectId: string | null;
  modelSyncState: ModelSyncState;
  modelSyncAddedCount: number;
  modelSyncDeletedCount: number;
  modelSyncError: string | null;
}

export const initialState: ProjectModelsState = {
  models: [],
  loading: false,
  error: null,
  snapshotSuccess: false,
  ingestSuccess: false,
  pagination: {},
  activeSyncProjectId: null,
  modelSyncState: 'idle',
  modelSyncAddedCount: 0,
  modelSyncDeletedCount: 0,
  modelSyncError: null,
};

export const projectModelsReducer = createReducer(
  initialState,

  // Search
  on(ProjectModelsActions.searchModels, (state) => ({ ...state, loading: true, error: null })),
  on(ProjectModelsActions.searchModelsSuccess, (state, { models, pagination }) => ({
    ...state,
    models,
    pagination,
    loading: false,
    error: null,
  })),
  on(ProjectModelsActions.searchModelsFailure, (state, { error }) => ({ ...state, loading: false, error })),

  // Search by project
  on(ProjectModelsActions.searchModelsByProject, (state) => ({ ...state, loading: true, error: null })),
  on(ProjectModelsActions.searchModelsByProjectSuccess, (state, { models, pagination }) => ({
    ...state,
    models,
    pagination,
    loading: false,
    error: null,
  })),
  on(ProjectModelsActions.searchModelsByProjectFailure, (state, { error }) => ({ ...state, loading: false, error })),

  // Snapshot
  on(ProjectModelsActions.snapshotModel, (state) => ({
    ...state,
    loading: true,
    error: null,
    snapshotSuccess: false,
  })),
  on(ProjectModelsActions.snapshotModelSuccess, (state) => ({
    ...state,
    loading: false,
    snapshotSuccess: true,
    error: null,
  })),
  on(ProjectModelsActions.snapshotModelFailure, (state, { error }) => ({ ...state, loading: false, error })),

  // Ingest
  on(ProjectModelsActions.ingestModel, (state) => ({
    ...state,
    loading: true,
    error: null,
    ingestSuccess: false,
  })),
  on(ProjectModelsActions.ingestModelSuccess, (state) => ({
    ...state,
    loading: false,
    ingestSuccess: true,
    error: null,
  })),
  on(ProjectModelsActions.ingestModelFailure, (state, { error }) => ({ ...state, loading: false, error })),

  // Sync / SignalR
  on(ProjectModelsActions.startModelSync, (state, { projectId }) => ({
    ...state,
    activeSyncProjectId: projectId,
    modelSyncState: 'scanning',
    modelSyncAddedCount: 0,
    modelSyncDeletedCount: 0,
    modelSyncError: null,
  })),
  on(ProjectModelsActions.startModelSyncSuccess, (state) => ({
    ...state,
    modelSyncError: null,
  })),
  on(ProjectModelsActions.startModelSyncFailure, (state, { error }) => ({
    ...state,
    modelSyncState: 'error',
    modelSyncError: error,
  })),
  on(ProjectModelsActions.modelSyncCompleted, (state, { projectId, addedCount, deletedCount }) => ({
    ...state,
    activeSyncProjectId: projectId,
    modelSyncState: 'scanned',
    modelSyncAddedCount: addedCount,
    modelSyncDeletedCount: deletedCount,
    modelSyncError: null,
  })),
  on(ProjectModelsActions.modelSyncErrored, (state, { projectId, error }) => ({
    ...state,
    activeSyncProjectId: projectId,
    modelSyncState: 'error',
    modelSyncError: error,
  })),

  // Lifecycle
  on(ProjectModelsActions.resetProjectModelsMutationState, (state) => ({
    ...state,
    snapshotSuccess: false,
    ingestSuccess: false,
    error: null,
    modelSyncState: 'idle',
    modelSyncAddedCount: 0,
    modelSyncDeletedCount: 0,
    modelSyncError: null,
  }))
);
