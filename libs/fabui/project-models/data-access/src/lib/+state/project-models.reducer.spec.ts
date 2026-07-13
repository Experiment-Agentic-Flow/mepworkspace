import { describe, expect, it } from '@jest/globals';

import { IModel } from '@hcworkspace/fabui/project-models/models';
import * as ProjectModelsActions from './project-models.actions';
import { ProjectModelsState, initialState, projectModelsReducer } from './project-models.reducer';

const createModel = (overrides: Partial<IModel> = {}): IModel => ({
  id: 'model-1',
  projectId: 'project-001',
  trimbleConnect: { projectId: 'tc-proj-1', region: 'US' },
  modelId: 'tc-model-1',
  versionId: 'version-1',
  revision: 1,
  size: 1024,
  name: 'Model One',
  path: '/models/one',
  ingested: false,
  outdated: false,
  createInfo: {
    timestamp: '2026-01-01T00:00:00.000Z',
    trimbleId: 'user-1',
    email: 'user@test.com',
    firstName: 'John',
    lastName: 'Doe',
    fullName: 'John Doe',
  },
  updateInfo: {
    timestamp: '2026-01-01T00:00:00.000Z',
    trimbleId: 'user-1',
    email: 'user@test.com',
    firstName: 'John',
    lastName: 'Doe',
    fullName: 'John Doe',
  },
  ...overrides,
});

describe('projectModelsReducer', () => {
  it('should return the initial state when the action is unknown', () => {
    const state = projectModelsReducer(initialState, { type: 'Unknown' } as any);
    expect(state).toBe(initialState);
  });

  // --- Search ---------------------------------------------------------------

  it('should set loading true and clear error on searchModels', () => {
    const state = projectModelsReducer(
      { ...initialState, error: 'prior error' },
      ProjectModelsActions.searchModels({ request: { pagination: { pageIndex: 0, pageSize: 10 } } })
    );

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('should set models, pagination, and loading false on searchModelsSuccess', () => {
    const models = [createModel()];
    const pagination = { pageIndex: 0, pageSize: 10, totalItems: 1, totalPages: 1 };

    const state = projectModelsReducer(
      { ...initialState, loading: true },
      ProjectModelsActions.searchModelsSuccess({ models, pagination })
    );

    expect(state.models).toEqual(models);
    expect(state.pagination).toEqual(pagination);
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('should set error and loading false on searchModelsFailure', () => {
    const state = projectModelsReducer(
      { ...initialState, loading: true },
      ProjectModelsActions.searchModelsFailure({ error: 'search failed' })
    );

    expect(state.loading).toBe(false);
    expect(state.error).toBe('search failed');
  });

  // --- Search by project ----------------------------------------------------

  it('should set loading true and clear error on searchModelsByProject', () => {
    const state = projectModelsReducer(
      { ...initialState, error: 'prior error' },
      ProjectModelsActions.searchModelsByProject({
        projectId: 'project-001',
        request: { pagination: { pageIndex: 0, pageSize: 10 } },
      })
    );

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('should set models, pagination, and loading false on searchModelsByProjectSuccess', () => {
    const models = [createModel({ id: 'model-2' })];
    const pagination = { pageIndex: 0, pageSize: 10, totalItems: 1, totalPages: 1 };

    const state = projectModelsReducer(
      { ...initialState, loading: true },
      ProjectModelsActions.searchModelsByProjectSuccess({ models, pagination })
    );

    expect(state.models).toEqual(models);
    expect(state.pagination).toEqual(pagination);
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('should set error and loading false on searchModelsByProjectFailure', () => {
    const state = projectModelsReducer(
      { ...initialState, loading: true },
      ProjectModelsActions.searchModelsByProjectFailure({ error: 'project search failed' })
    );

    expect(state.loading).toBe(false);
    expect(state.error).toBe('project search failed');
  });

  // --- Snapshot -------------------------------------------------------------

  it('should set loading true, clear error, and reset snapshotSuccess on snapshotModel', () => {
    const state = projectModelsReducer(
      { ...initialState, snapshotSuccess: true, error: 'prior error' },
      ProjectModelsActions.snapshotModel({ request: { projectId: 'proj-1', modelId: 'model-1' } })
    );

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
    expect(state.snapshotSuccess).toBe(false);
  });

  it('should set snapshotSuccess true and loading false on snapshotModelSuccess', () => {
    const response = {
      id: 'snap-1',
      projectId: 'proj-1',
      modelId: 'model-1',
      versionId: 'v1',
      revision: 1,
      size: 100,
      name: null,
      path: null,
      partCount: 0,
    };

    const state = projectModelsReducer(
      { ...initialState, loading: true },
      ProjectModelsActions.snapshotModelSuccess({ response })
    );

    expect(state.loading).toBe(false);
    expect(state.snapshotSuccess).toBe(true);
    expect(state.error).toBeNull();
  });

  it('should set error and loading false on snapshotModelFailure', () => {
    const state = projectModelsReducer(
      { ...initialState, loading: true },
      ProjectModelsActions.snapshotModelFailure({ error: 'snapshot failed' })
    );

    expect(state.loading).toBe(false);
    expect(state.error).toBe('snapshot failed');
  });

  // --- Ingest ---------------------------------------------------------------

  it('should set loading true, clear error, and reset ingestSuccess on ingestModel', () => {
    const state = projectModelsReducer(
      { ...initialState, ingestSuccess: true, error: 'prior error' },
      ProjectModelsActions.ingestModel({ request: { projectId: 'proj-1', modelId: 'model-1', versionId: 'v1' } })
    );

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
    expect(state.ingestSuccess).toBe(false);
  });

  it('should set ingestSuccess true and loading false on ingestModelSuccess', () => {
    const response = {
      projectId: 'proj-1',
      modelId: 'model-1',
      versionId: 'v1',
      addedCount: 5,
      updatedCount: 2,
      removedCount: 1,
    };

    const state = projectModelsReducer(
      { ...initialState, loading: true },
      ProjectModelsActions.ingestModelSuccess({ response })
    );

    expect(state.loading).toBe(false);
    expect(state.ingestSuccess).toBe(true);
    expect(state.error).toBeNull();
  });

  it('should set error and loading false on ingestModelFailure', () => {
    const state = projectModelsReducer(
      { ...initialState, loading: true },
      ProjectModelsActions.ingestModelFailure({ error: 'ingest failed' })
    );

    expect(state.loading).toBe(false);
    expect(state.error).toBe('ingest failed');
  });

  // --- Model Sync -----------------------------------------------------------

  it('should set scan state to scanning on startModelSync', () => {
    const state = projectModelsReducer(
      { ...initialState, modelSyncState: 'idle', modelSyncError: 'stale error' },
      ProjectModelsActions.startModelSync({ projectId: 'project-001' })
    );

    expect(state.activeSyncProjectId).toBe('project-001');
    expect(state.modelSyncState).toBe('scanning');
    expect(state.modelSyncError).toBeNull();
    expect(state.modelSyncAddedCount).toBe(0);
    expect(state.modelSyncDeletedCount).toBe(0);
  });

  it('should set scan state to scanned and update counts on modelSyncCompleted', () => {
    const state = projectModelsReducer(
      { ...initialState, modelSyncState: 'scanning', activeSyncProjectId: 'project-001' },
      ProjectModelsActions.modelSyncCompleted({ projectId: 'project-001', addedCount: 6, deletedCount: 2 })
    );

    expect(state.activeSyncProjectId).toBe('project-001');
    expect(state.modelSyncState).toBe('scanned');
    expect(state.modelSyncAddedCount).toBe(6);
    expect(state.modelSyncDeletedCount).toBe(2);
    expect(state.modelSyncError).toBeNull();
  });

  it('should set scan state to error on modelSyncErrored', () => {
    const state = projectModelsReducer(
      { ...initialState, modelSyncState: 'scanning' },
      ProjectModelsActions.modelSyncErrored({ projectId: 'project-001', error: 'sync failed' })
    );

    expect(state.activeSyncProjectId).toBe('project-001');
    expect(state.modelSyncState).toBe('error');
    expect(state.modelSyncError).toBe('sync failed');
  });

  it('should set scan state to error on startModelSyncFailure', () => {
    const state = projectModelsReducer(
      { ...initialState, modelSyncState: 'scanning' },
      ProjectModelsActions.startModelSyncFailure({ projectId: 'project-001', error: 'start failed' })
    );

    expect(state.modelSyncState).toBe('error');
    expect(state.modelSyncError).toBe('start failed');
  });

  // --- Lifecycle ------------------------------------------------------------

  it('should reset snapshotSuccess, ingestSuccess, and error on resetProjectModelsMutationState', () => {
    const populatedState: ProjectModelsState = {
      ...initialState,
      snapshotSuccess: true,
      ingestSuccess: true,
      error: 'stale error',
      modelSyncState: 'error',
      modelSyncError: 'sync failed',
      modelSyncAddedCount: 3,
      modelSyncDeletedCount: 1,
    };

    const state = projectModelsReducer(populatedState, ProjectModelsActions.resetProjectModelsMutationState());

    expect(state.snapshotSuccess).toBe(false);
    expect(state.ingestSuccess).toBe(false);
    expect(state.error).toBeNull();
    expect(state.modelSyncState).toBe('idle');
    expect(state.modelSyncError).toBeNull();
    expect(state.modelSyncAddedCount).toBe(0);
    expect(state.modelSyncDeletedCount).toBe(0);
  });

  it('should preserve models and pagination when resetting mutation state', () => {
    const models = [createModel()];
    const pagination = { pageIndex: 0, pageSize: 10, totalItems: 1, totalPages: 1 };
    const populatedState: ProjectModelsState = { ...initialState, models, pagination, snapshotSuccess: true };

    const state = projectModelsReducer(populatedState, ProjectModelsActions.resetProjectModelsMutationState());

    expect(state.models).toEqual(models);
    expect(state.pagination).toEqual(pagination);
  });
});
