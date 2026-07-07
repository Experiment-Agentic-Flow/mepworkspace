import { IModel, PaginationMetadata } from '@hcworkspace/fabui/project-models/models';
import { createReducer, on } from '@ngrx/store';
import * as ProjectModelsActions from './project-models.actions';

export const PROJECT_MODELS_FEATURE_KEY = 'fabuiProjectModels';

export interface ProjectModelsState {
  models: IModel[];
  loading: boolean;
  error: string | null;
  snapshotSuccess: boolean;
  ingestSuccess: boolean;
  pagination: PaginationMetadata;
}

export const initialState: ProjectModelsState = {
  models: [],
  loading: false,
  error: null,
  snapshotSuccess: false,
  ingestSuccess: false,
  pagination: {},
};

export const projectModelsReducer = createReducer(
  initialState,

  // Search
  on(ProjectModelsActions.searchModels, (state) => ({ ...state, loading: true, error: null })),
  on(ProjectModelsActions.searchModelsSuccess, (state, { models, pagination }) => ({
    ...state, models, pagination, loading: false, error: null,
  })),
  on(ProjectModelsActions.searchModelsFailure, (state, { error }) => ({ ...state, loading: false, error })),

  // Search by project
  on(ProjectModelsActions.searchModelsByProject, (state) => ({ ...state, loading: true, error: null })),
  on(ProjectModelsActions.searchModelsByProjectSuccess, (state, { models, pagination }) => ({
    ...state, models, pagination, loading: false, error: null,
  })),
  on(ProjectModelsActions.searchModelsByProjectFailure, (state, { error }) => ({ ...state, loading: false, error })),

  // Snapshot
  on(ProjectModelsActions.snapshotModel, (state) => ({
    ...state, loading: true, error: null, snapshotSuccess: false,
  })),
  on(ProjectModelsActions.snapshotModelSuccess, (state) => ({
    ...state, loading: false, snapshotSuccess: true, error: null,
  })),
  on(ProjectModelsActions.snapshotModelFailure, (state, { error }) => ({ ...state, loading: false, error })),

  // Ingest
  on(ProjectModelsActions.ingestModel, (state) => ({
    ...state, loading: true, error: null, ingestSuccess: false,
  })),
  on(ProjectModelsActions.ingestModelSuccess, (state) => ({
    ...state, loading: false, ingestSuccess: true, error: null,
  })),
  on(ProjectModelsActions.ingestModelFailure, (state, { error }) => ({ ...state, loading: false, error })),

  // Lifecycle
  on(ProjectModelsActions.resetProjectModelsMutationState, (state) => ({
    ...state, snapshotSuccess: false, ingestSuccess: false, error: null,
  }))
);
