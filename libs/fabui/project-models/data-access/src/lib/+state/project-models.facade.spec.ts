import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Actions } from '@ngrx/effects';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Subject, firstValueFrom } from 'rxjs';

import { IModel } from '@hcworkspace/fabui/project-models/models';
import * as ProjectModelsActions from './project-models.actions';
import { ProjectModelsFacade } from './project-models.facade';
import { PROJECT_MODELS_FEATURE_KEY } from './project-models.reducer';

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

describe('ProjectModelsFacade', () => {
  let facade: ProjectModelsFacade;
  let store: MockStore;
  let actionsSubject: Subject<Action>;

  beforeEach(() => {
    jest.resetAllMocks();
    actionsSubject = new Subject<Action>();

    TestBed.configureTestingModule({
      providers: [
        ProjectModelsFacade,
        provideMockStore({
          initialState: {
            [PROJECT_MODELS_FEATURE_KEY]: {
              models: [
                createModel({ id: 'model-1', projectId: 'project-001', ingested: false, outdated: false }),
                createModel({ id: 'model-2', projectId: 'project-001', ingested: true, outdated: false }),
                createModel({ id: 'model-3', projectId: 'project-002', ingested: false, outdated: true }),
              ],
              loading: false,
              error: null,
              snapshotSuccess: false,
              ingestSuccess: false,
              pagination: { pageIndex: 0, pageSize: 10, totalItems: 3, totalPages: 1 },
              activeSyncProjectId: 'project-001',
              modelSyncState: 'idle',
              modelSyncAddedCount: 0,
              modelSyncDeletedCount: 0,
              modelSyncError: null,
            },
          },
        }),
        { provide: Actions, useValue: new Actions(actionsSubject) },
      ],
    });

    facade = TestBed.inject(ProjectModelsFacade);
    store = TestBed.inject(Store) as MockStore;
    jest.spyOn(store, 'dispatch');
  });

  it('should expose selector-driven observables reflecting initial state', async () => {
    await expect(firstValueFrom(facade.models$)).resolves.toHaveLength(3);
    await expect(firstValueFrom(facade.loading$)).resolves.toBe(false);
    await expect(firstValueFrom(facade.error$)).resolves.toBeNull();
    await expect(firstValueFrom(facade.snapshotSuccess$)).resolves.toBe(false);
    await expect(firstValueFrom(facade.ingestSuccess$)).resolves.toBe(false);
    await expect(firstValueFrom(facade.modelSyncState$)).resolves.toBe('idle');
    await expect(firstValueFrom(facade.modelSyncError$)).resolves.toBeNull();
    await expect(firstValueFrom(facade.modelSyncAddedCount$)).resolves.toBe(0);
    await expect(firstValueFrom(facade.modelSyncDeletedCount$)).resolves.toBe(0);
    await expect(firstValueFrom(facade.pagination$)).resolves.toEqual({
      pageIndex: 0,
      pageSize: 10,
      totalItems: 3,
      totalPages: 1,
    });
  });

  it('should dispatch all actions without optional apiMessagesContext', () => {
    const searchRequest = { pagination: { pageIndex: 0, pageSize: 10 } };

    facade.searchModels(searchRequest);
    facade.searchModelsByProject('project-001', searchRequest);
    facade.snapshotModel({ projectId: 'proj-1', modelId: 'model-1' });
    facade.ingestModel({ projectId: 'proj-1', modelId: 'model-1', versionId: 'v1' });
    facade.createModelSyncSignalR('project-001');
    facade.disconnectModelSyncSignalR('project-001');
    facade.startModelSync('project-001');
    facade.resetMutationState();

    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectModelsActions.searchModels({ request: searchRequest })
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectModelsActions.searchModelsByProject({ projectId: 'project-001', request: searchRequest })
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectModelsActions.snapshotModel({ request: { projectId: 'proj-1', modelId: 'model-1' } })
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectModelsActions.ingestModel({ request: { projectId: 'proj-1', modelId: 'model-1', versionId: 'v1' } })
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectModelsActions.createModelSyncSignalR({ projectId: 'project-001' })
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectModelsActions.disconnectModelSyncSignalR({ projectId: 'project-001' })
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectModelsActions.startModelSync({ projectId: 'project-001' })
    );
    expect(store.dispatch).toHaveBeenCalledWith(ProjectModelsActions.resetProjectModelsMutationState());
  });

  it('should dispatch actions with explicit apiMessagesContext when provided', () => {
    const searchRequest = { pagination: { pageIndex: 0, pageSize: 10 } };

    facade.searchModels(searchRequest, 'search-context');
    facade.searchModelsByProject('project-001', searchRequest, 'search-by-project-context');
    facade.snapshotModel({ projectId: 'proj-1', modelId: 'model-1' }, 'snapshot-context');
    facade.ingestModel({ projectId: 'proj-1', modelId: 'model-1', versionId: 'v1' }, 'ingest-context');
    facade.startModelSync('project-001', 'sync-context');

    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectModelsActions.searchModels({ request: searchRequest, apiMessagesContext: 'search-context' })
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectModelsActions.searchModelsByProject({
        projectId: 'project-001',
        request: searchRequest,
        apiMessagesContext: 'search-by-project-context',
      })
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectModelsActions.snapshotModel({
        request: { projectId: 'proj-1', modelId: 'model-1' },
        apiMessagesContext: 'snapshot-context',
      })
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectModelsActions.ingestModel({
        request: { projectId: 'proj-1', modelId: 'model-1', versionId: 'v1' },
        apiMessagesContext: 'ingest-context',
      })
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectModelsActions.startModelSync({ projectId: 'project-001', apiMessagesContext: 'sync-context' })
    );
  });

  it('should expose parameterized selector helpers', async () => {
    await expect(firstValueFrom(facade.selectModelById('model-1'))).resolves.toEqual(
      expect.objectContaining({ id: 'model-1' })
    );
    await expect(firstValueFrom(facade.selectModelsByProject('project-001'))).resolves.toHaveLength(2);
    await expect(firstValueFrom(facade.selectIngestedModels())).resolves.toHaveLength(1);
    await expect(firstValueFrom(facade.selectOutdatedModels())).resolves.toHaveLength(1);
  });

  it('should return undefined from selectModelById when no model matches', async () => {
    await expect(firstValueFrom(facade.selectModelById('nonexistent'))).resolves.toBeUndefined();
  });

  it('should emit snapshotModelSuccess$ and ingestModelSuccess$ action streams', async () => {
    const snapshotResponse = {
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
    const ingestResponse = {
      projectId: 'proj-1',
      modelId: 'model-1',
      versionId: 'v1',
      addedCount: 5,
      updatedCount: 2,
      removedCount: 1,
    };

    const snapshotSuccess = ProjectModelsActions.snapshotModelSuccess({ response: snapshotResponse as any });
    const ingestSuccess = ProjectModelsActions.ingestModelSuccess({ response: ingestResponse as any });

    const snapshotSuccessPromise = firstValueFrom(facade.snapshotModelSuccess$);
    const ingestSuccessPromise = firstValueFrom(facade.ingestModelSuccess$);

    actionsSubject.next(snapshotSuccess);
    actionsSubject.next(ingestSuccess);

    await expect(snapshotSuccessPromise).resolves.toEqual(snapshotSuccess);
    await expect(ingestSuccessPromise).resolves.toEqual(ingestSuccess);
  });

  it('should emit snapshotModelFailure$ and ingestModelFailure$ action streams', async () => {
    const snapshotFailure = ProjectModelsActions.snapshotModelFailure({ error: 'snapshot failed' });
    const ingestFailure = ProjectModelsActions.ingestModelFailure({ error: 'ingest failed' });

    const snapshotFailurePromise = firstValueFrom(facade.snapshotModelFailure$);
    const ingestFailurePromise = firstValueFrom(facade.ingestModelFailure$);

    actionsSubject.next(snapshotFailure);
    actionsSubject.next(ingestFailure);

    await expect(snapshotFailurePromise).resolves.toEqual(snapshotFailure);
    await expect(ingestFailurePromise).resolves.toEqual(ingestFailure);
  });

  it('should emit modelSyncCompleted$ and modelSyncErrored$ action streams', async () => {
    const modelSyncCompleted = ProjectModelsActions.modelSyncCompleted({
      projectId: 'project-001',
      addedCount: 4,
      deletedCount: 2,
    });
    const modelSyncErrored = ProjectModelsActions.modelSyncErrored({
      projectId: 'project-001',
      error: 'sync error',
    });

    const completedPromise = firstValueFrom(facade.modelSyncCompleted$);
    const erroredPromise = firstValueFrom(facade.modelSyncErrored$);

    actionsSubject.next(modelSyncCompleted);
    actionsSubject.next(modelSyncErrored);

    await expect(completedPromise).resolves.toEqual(modelSyncCompleted);
    await expect(erroredPromise).resolves.toEqual(modelSyncErrored);
  });
});
