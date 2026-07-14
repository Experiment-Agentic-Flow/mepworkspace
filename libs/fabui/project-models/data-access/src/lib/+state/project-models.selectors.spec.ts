import { describe, expect, it } from '@jest/globals';

import { IModel } from '@hcworkspace/fabui/project-models/models';
import { ProjectModelsState } from './project-models.reducer';
import { projectModelsQuery } from './project-models.selectors';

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

describe('projectModelsQuery', () => {
  const state: ProjectModelsState = {
    models: [
      createModel({ id: 'model-1', projectId: 'project-001', ingested: false, outdated: false }),
      createModel({ id: 'model-2', projectId: 'project-001', ingested: true, outdated: false }),
      createModel({ id: 'model-3', projectId: 'project-002', ingested: false, outdated: true }),
    ],
    loading: true,
    error: 'boom',
    snapshotSuccess: true,
    ingestSuccess: true,
    pagination: { pageIndex: 0, pageSize: 10, totalItems: 3, totalPages: 1 },
    activeSyncProjectId: 'project-001',
    modelSyncState: 'scanned',
    modelSyncAddedCount: 4,
    modelSyncDeletedCount: 1,
    modelSyncError: null,
  };

  it('should select the models list', () => {
    expect(projectModelsQuery.getModels.projector(state)).toHaveLength(3);
  });

  it('should select loading state', () => {
    expect(projectModelsQuery.getLoading.projector(state)).toBe(true);
  });

  it('should select error state', () => {
    expect(projectModelsQuery.getError.projector(state)).toBe('boom');
  });

  it('should select snapshotSuccess', () => {
    expect(projectModelsQuery.getSnapshotSuccess.projector(state)).toBe(true);
  });

  it('should select ingestSuccess', () => {
    expect(projectModelsQuery.getIngestSuccess.projector(state)).toBe(true);
  });

  it('should select pagination', () => {
    expect(projectModelsQuery.getPagination.projector(state)).toEqual({
      pageIndex: 0,
      pageSize: 10,
      totalItems: 3,
      totalPages: 1,
    });
  });

  it('should select model sync state', () => {
    expect(projectModelsQuery.getModelSyncState.projector(state)).toBe('scanned');
  });

  it('should select model sync added/deleted counts', () => {
    expect(projectModelsQuery.getModelSyncAddedCount.projector(state)).toBe(4);
    expect(projectModelsQuery.getModelSyncDeletedCount.projector(state)).toBe(1);
  });

  it('should select model sync error', () => {
    expect(projectModelsQuery.getModelSyncError.projector(state)).toBeNull();
  });

  it('should select model by id', () => {
    const selector = projectModelsQuery.selectModelById('model-2');
    expect(selector.projector(state.models)?.id).toBe('model-2');
  });

  it('should return undefined when no model matches the given id', () => {
    const selector = projectModelsQuery.selectModelById('nonexistent');
    expect(selector.projector(state.models)).toBeUndefined();
  });

  it('should select models filtered by projectId', () => {
    const selector = projectModelsQuery.selectModelsByProject('project-001');
    const result = selector.projector(state.models);

    expect(result).toHaveLength(2);
    expect(result.every((m) => m.projectId === 'project-001')).toBe(true);
  });

  it('should return empty array when no models match the given projectId', () => {
    const selector = projectModelsQuery.selectModelsByProject('nonexistent');
    expect(selector.projector(state.models)).toHaveLength(0);
  });

  it('should select only ingested models', () => {
    const result = projectModelsQuery.selectIngestedModels.projector(state.models);

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('model-2');
  });

  it('should select only outdated models', () => {
    const result = projectModelsQuery.selectOutdatedModels.projector(state.models);

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('model-3');
  });

  it('should return empty arrays for ingested and outdated when models list is empty', () => {
    expect(projectModelsQuery.selectIngestedModels.projector([])).toHaveLength(0);
    expect(projectModelsQuery.selectOutdatedModels.projector([])).toHaveLength(0);
  });
});
