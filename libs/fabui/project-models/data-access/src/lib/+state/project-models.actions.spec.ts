import { describe, expect, it } from '@jest/globals';
import * as ProjectModelsActions from './project-models.actions';

describe('ProjectModels Actions', () => {
  it('should create searchModels action with correct type', () => {
    const request = { pagination: { pageIndex: 0, pageSize: 10 } };
    const action = ProjectModelsActions.searchModels({ request });
    expect(action.type).toBe('[FabProjectModels] Search Models');
    expect(action.request).toEqual(request);
  });

  it('should create searchModelsSuccess action with correct type', () => {
    const action = ProjectModelsActions.searchModelsSuccess({ models: [], pagination: {} });
    expect(action.type).toBe('[FabProjectModels] Search Models Success');
  });

  it('should create searchModelsFailure action with correct type', () => {
    const action = ProjectModelsActions.searchModelsFailure({ error: 'error' });
    expect(action.type).toBe('[FabProjectModels] Search Models Failure');
    expect(action.error).toBe('error');
  });

  it('should create searchModelsByProject action with correct type', () => {
    const request = { pagination: { pageIndex: 0, pageSize: 10 } };
    const action = ProjectModelsActions.searchModelsByProject({ projectId: 'proj-1', request });
    expect(action.type).toBe('[FabProjectModels] Search Models By Project');
    expect(action.projectId).toBe('proj-1');
  });

  it('should create searchModelsByProjectSuccess action with correct type', () => {
    const action = ProjectModelsActions.searchModelsByProjectSuccess({ models: [], pagination: {} });
    expect(action.type).toBe('[FabProjectModels] Search Models By Project Success');
  });

  it('should create searchModelsByProjectFailure action with correct type', () => {
    const action = ProjectModelsActions.searchModelsByProjectFailure({ error: 'error' });
    expect(action.type).toBe('[FabProjectModels] Search Models By Project Failure');
  });

  it('should create snapshotModel action with correct type', () => {
    const action = ProjectModelsActions.snapshotModel({
      request: { projectId: 'proj-1', modelId: 'model-1' },
    });
    expect(action.type).toBe('[FabProjectModels] Snapshot Model');
  });

  it('should create snapshotModelSuccess action with correct type', () => {
    const response = { id: null, projectId: null, modelId: null, versionId: null, revision: 0, size: 0, name: null, path: null, partCount: 0 };
    const action = ProjectModelsActions.snapshotModelSuccess({ response });
    expect(action.type).toBe('[FabProjectModels] Snapshot Model Success');
  });

  it('should create snapshotModelFailure action with correct type', () => {
    const action = ProjectModelsActions.snapshotModelFailure({ error: 'error' });
    expect(action.type).toBe('[FabProjectModels] Snapshot Model Failure');
  });

  it('should create ingestModel action with correct type', () => {
    const action = ProjectModelsActions.ingestModel({
      request: { projectId: 'proj-1', modelId: 'model-1', versionId: 'v1' },
    });
    expect(action.type).toBe('[FabProjectModels] Ingest Model');
  });

  it('should create ingestModelSuccess action with correct type', () => {
    const response = { projectId: null, modelId: null, versionId: null, addedCount: 0, updatedCount: 0, removedCount: 0 };
    const action = ProjectModelsActions.ingestModelSuccess({ response });
    expect(action.type).toBe('[FabProjectModels] Ingest Model Success');
  });

  it('should create ingestModelFailure action with correct type', () => {
    const action = ProjectModelsActions.ingestModelFailure({ error: 'error' });
    expect(action.type).toBe('[FabProjectModels] Ingest Model Failure');
  });

  it('should create resetProjectModelsMutationState action with correct type', () => {
    const action = ProjectModelsActions.resetProjectModelsMutationState();
    expect(action.type).toBe('[FabProjectModels] Reset Mutation State');
  });
});
