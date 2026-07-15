import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { ReplaySubject, firstValueFrom, of, throwError } from 'rxjs';
import { createSignalRHub, signalrError, signalrHubUnstarted, stopSignalRHub } from 'ngrx-signalr-core';

import { ProjectModelsDataAccessConfig } from '../config/project-models.config';
import { ProjectModelsService } from '../services/project-models.service';
import * as ProjectModelsActions from './project-models.actions';
import { ProjectModelsEffects } from './project-models.effects';

const API_CONTEXTS = {
  search: 'project-models.model-list',
  searchByProject: 'project-models.model-list-by-project',
  snapshot: 'project-models.model-snapshot',
  ingest: 'project-models.model-ingest',
  sync: 'project-models.model-sync',
} as const;

describe('ProjectModelsEffects', () => {
  let actions$: ReplaySubject<Action>;
  let effects: ProjectModelsEffects;
  let projectModelsService: {
    searchModels: jest.Mock;
    searchModelsByProject: jest.Mock;
    snapshotModel: jest.Mock;
    ingestModel: jest.Mock;
    syncModels: jest.Mock;
  };

  beforeEach(() => {
    jest.resetAllMocks();
    actions$ = new ReplaySubject<Action>(1);

    projectModelsService = {
      searchModels: jest.fn(),
      searchModelsByProject: jest.fn(),
      snapshotModel: jest.fn(),
      ingestModel: jest.fn(),
      syncModels: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        ProjectModelsEffects,
        provideMockActions(() => actions$),
        { provide: ProjectModelsService, useValue: projectModelsService },
        {
          provide: ProjectModelsDataAccessConfig,
          useValue: {
            corsaApiUrl: 'http://test',
            modelSyncHubName: 'ModelsHub',
            modelSyncHubUrl: 'http://test/model/modelshub',
          },
        },
      ],
    });

    effects = TestBed.inject(ProjectModelsEffects);
  });

  describe('searchModels$', () => {
    it('should dispatch searchModelsSuccess when service call succeeds', async () => {
      const response = { data: [{ id: 'model-1' }], pagination: { pageIndex: 0, totalItems: 1 } };
      projectModelsService.searchModels.mockReturnValue(of(response as any));

      const resultPromise = firstValueFrom(effects.searchModels$);
      actions$.next(
        ProjectModelsActions.searchModels({ request: { pagination: { pageIndex: 0, pageSize: 10 } } })
      );
      const result = await resultPromise;

      expect(result).toEqual(
        ProjectModelsActions.searchModelsSuccess({
          models: response.data as any,
          pagination: response.pagination as any,
        })
      );
      expect(projectModelsService.searchModels).toHaveBeenCalledWith(
        { pagination: { pageIndex: 0, pageSize: 10 } },
        API_CONTEXTS.search
      );
    });

    it('should dispatch searchModelsFailure when service throws an Error', async () => {
      projectModelsService.searchModels.mockReturnValue(throwError(() => new Error('search error')));

      const resultPromise = firstValueFrom(effects.searchModels$);
      actions$.next(
        ProjectModelsActions.searchModels({ request: { pagination: { pageIndex: 0, pageSize: 10 } } })
      );
      const result = await resultPromise;

      expect(result).toEqual(ProjectModelsActions.searchModelsFailure({ error: 'search error' }));
    });

    it('should dispatch searchModelsFailure when service throws a non-Error value', async () => {
      projectModelsService.searchModels.mockReturnValue(throwError(() => 'raw search error'));

      const resultPromise = firstValueFrom(effects.searchModels$);
      actions$.next(
        ProjectModelsActions.searchModels({ request: { pagination: { pageIndex: 0, pageSize: 10 } } })
      );
      const result = await resultPromise;

      expect(result).toEqual(ProjectModelsActions.searchModelsFailure({ error: 'raw search error' }));
    });

    it('should default models to [] and pagination to {} when response fields are missing', async () => {
      projectModelsService.searchModels.mockReturnValue(of({} as any));

      const resultPromise = firstValueFrom(effects.searchModels$);
      actions$.next(
        ProjectModelsActions.searchModels({ request: { pagination: { pageIndex: 0, pageSize: 10 } } })
      );
      const result = await resultPromise;

      expect(result).toEqual(
        ProjectModelsActions.searchModelsSuccess({ models: [], pagination: {} as any })
      );
    });

    it('should use explicit apiMessagesContext from the action when provided', async () => {
      projectModelsService.searchModels.mockReturnValue(of({ data: [], pagination: {} } as any));

      const resultPromise = firstValueFrom(effects.searchModels$);
      actions$.next(
        ProjectModelsActions.searchModels({
          request: { pagination: { pageIndex: 0, pageSize: 10 } },
          apiMessagesContext: 'custom-context',
        })
      );
      await resultPromise;

      expect(projectModelsService.searchModels).toHaveBeenCalledWith(
        expect.anything(),
        'custom-context'
      );
    });
  });

  describe('searchModelsByProject$', () => {
    it('should dispatch searchModelsByProjectSuccess when service call succeeds', async () => {
      const response = { data: [{ id: 'model-2' }], pagination: { pageIndex: 0, totalItems: 1 } };
      projectModelsService.searchModelsByProject.mockReturnValue(of(response as any));

      const resultPromise = firstValueFrom(effects.searchModelsByProject$);
      actions$.next(
        ProjectModelsActions.searchModelsByProject({
          projectId: 'project-001',
          request: { pagination: { pageIndex: 0, pageSize: 10 } },
        })
      );
      const result = await resultPromise;

      expect(result).toEqual(
        ProjectModelsActions.searchModelsByProjectSuccess({
          models: response.data as any,
          pagination: response.pagination as any,
        })
      );
      expect(projectModelsService.searchModelsByProject).toHaveBeenCalledWith(
        'project-001',
        { pagination: { pageIndex: 0, pageSize: 10 } },
        API_CONTEXTS.searchByProject
      );
    });

    it('should dispatch searchModelsByProjectFailure when service throws an Error', async () => {
      projectModelsService.searchModelsByProject.mockReturnValue(
        throwError(() => new Error('project search error'))
      );

      const resultPromise = firstValueFrom(effects.searchModelsByProject$);
      actions$.next(
        ProjectModelsActions.searchModelsByProject({
          projectId: 'project-001',
          request: { pagination: { pageIndex: 0, pageSize: 10 } },
        })
      );
      const result = await resultPromise;

      expect(result).toEqual(
        ProjectModelsActions.searchModelsByProjectFailure({ error: 'project search error' })
      );
    });

    it('should dispatch searchModelsByProjectFailure when service throws a non-Error value', async () => {
      projectModelsService.searchModelsByProject.mockReturnValue(throwError(() => 'raw project error'));

      const resultPromise = firstValueFrom(effects.searchModelsByProject$);
      actions$.next(
        ProjectModelsActions.searchModelsByProject({
          projectId: 'project-001',
          request: { pagination: { pageIndex: 0, pageSize: 10 } },
        })
      );
      const result = await resultPromise;

      expect(result).toEqual(
        ProjectModelsActions.searchModelsByProjectFailure({ error: 'raw project error' })
      );
    });

    it('should default models to [] and pagination to {} when response fields are missing', async () => {
      projectModelsService.searchModelsByProject.mockReturnValue(of({} as any));

      const resultPromise = firstValueFrom(effects.searchModelsByProject$);
      actions$.next(
        ProjectModelsActions.searchModelsByProject({
          projectId: 'project-001',
          request: { pagination: { pageIndex: 0, pageSize: 10 } },
        })
      );
      const result = await resultPromise;

      expect(result).toEqual(
        ProjectModelsActions.searchModelsByProjectSuccess({ models: [], pagination: {} as any })
      );
    });

    it('should use explicit apiMessagesContext from the action when provided', async () => {
      projectModelsService.searchModelsByProject.mockReturnValue(of({ data: [], pagination: {} } as any));

      const resultPromise = firstValueFrom(effects.searchModelsByProject$);
      actions$.next(
        ProjectModelsActions.searchModelsByProject({
          projectId: 'project-001',
          request: { pagination: { pageIndex: 0, pageSize: 10 } },
          apiMessagesContext: 'custom-project-context',
        })
      );
      await resultPromise;

      expect(projectModelsService.searchModelsByProject).toHaveBeenCalledWith(
        'project-001',
        expect.anything(),
        'custom-project-context'
      );
    });
  });

  describe('snapshotModel$', () => {
    it('should dispatch snapshotModelSuccess when service call succeeds', async () => {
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
      projectModelsService.snapshotModel.mockReturnValue(of(response as any));

      const resultPromise = firstValueFrom(effects.snapshotModel$);
      actions$.next(
        ProjectModelsActions.snapshotModel({ request: { projectId: 'proj-1', modelId: 'model-1' } })
      );
      const result = await resultPromise;

      expect(result).toEqual(ProjectModelsActions.snapshotModelSuccess({ response: response as any }));
      expect(projectModelsService.snapshotModel).toHaveBeenCalledWith(
        { projectId: 'proj-1', modelId: 'model-1' },
        API_CONTEXTS.snapshot
      );
    });

    it('should dispatch snapshotModelFailure when service throws an Error', async () => {
      projectModelsService.snapshotModel.mockReturnValue(throwError(() => new Error('snapshot error')));

      const resultPromise = firstValueFrom(effects.snapshotModel$);
      actions$.next(
        ProjectModelsActions.snapshotModel({ request: { projectId: 'proj-1', modelId: 'model-1' } })
      );
      const result = await resultPromise;

      expect(result).toEqual(ProjectModelsActions.snapshotModelFailure({ error: 'snapshot error' }));
    });

    it('should dispatch snapshotModelFailure when service throws a non-Error value', async () => {
      projectModelsService.snapshotModel.mockReturnValue(throwError(() => 'raw snapshot error'));

      const resultPromise = firstValueFrom(effects.snapshotModel$);
      actions$.next(
        ProjectModelsActions.snapshotModel({ request: { projectId: 'proj-1', modelId: 'model-1' } })
      );
      const result = await resultPromise;

      expect(result).toEqual(ProjectModelsActions.snapshotModelFailure({ error: 'raw snapshot error' }));
    });

    it('should use explicit apiMessagesContext from the action when provided', async () => {
      projectModelsService.snapshotModel.mockReturnValue(of({ id: 'snap-1' } as any));

      const resultPromise = firstValueFrom(effects.snapshotModel$);
      actions$.next(
        ProjectModelsActions.snapshotModel({
          request: { projectId: 'proj-1', modelId: 'model-1' },
          apiMessagesContext: 'custom-snapshot-context',
        })
      );
      await resultPromise;

      expect(projectModelsService.snapshotModel).toHaveBeenCalledWith(
        expect.anything(),
        'custom-snapshot-context'
      );
    });
  });

  describe('ingestModel$', () => {
    it('should dispatch ingestModelSuccess when service call succeeds', async () => {
      const response = {
        projectId: 'proj-1',
        modelId: 'model-1',
        versionId: 'v1',
        addedCount: 5,
        updatedCount: 2,
        removedCount: 1,
      };
      projectModelsService.ingestModel.mockReturnValue(of(response as any));

      const resultPromise = firstValueFrom(effects.ingestModel$);
      actions$.next(
        ProjectModelsActions.ingestModel({
          request: { projectId: 'proj-1', modelId: 'model-1', versionId: 'v1' },
        })
      );
      const result = await resultPromise;

      expect(result).toEqual(ProjectModelsActions.ingestModelSuccess({ response: response as any }));
      expect(projectModelsService.ingestModel).toHaveBeenCalledWith(
        { projectId: 'proj-1', modelId: 'model-1', versionId: 'v1' },
        API_CONTEXTS.ingest
      );
    });

    it('should dispatch ingestModelFailure when service throws an Error', async () => {
      projectModelsService.ingestModel.mockReturnValue(throwError(() => new Error('ingest error')));

      const resultPromise = firstValueFrom(effects.ingestModel$);
      actions$.next(
        ProjectModelsActions.ingestModel({
          request: { projectId: 'proj-1', modelId: 'model-1', versionId: 'v1' },
        })
      );
      const result = await resultPromise;

      expect(result).toEqual(ProjectModelsActions.ingestModelFailure({ error: 'ingest error' }));
    });

    it('should dispatch ingestModelFailure when service throws a non-Error value', async () => {
      projectModelsService.ingestModel.mockReturnValue(throwError(() => 'raw ingest error'));

      const resultPromise = firstValueFrom(effects.ingestModel$);
      actions$.next(
        ProjectModelsActions.ingestModel({
          request: { projectId: 'proj-1', modelId: 'model-1', versionId: 'v1' },
        })
      );
      const result = await resultPromise;

      expect(result).toEqual(ProjectModelsActions.ingestModelFailure({ error: 'raw ingest error' }));
    });

    it('should use explicit apiMessagesContext from the action when provided', async () => {
      projectModelsService.ingestModel.mockReturnValue(of({ projectId: 'proj-1' } as any));

      const resultPromise = firstValueFrom(effects.ingestModel$);
      actions$.next(
        ProjectModelsActions.ingestModel({
          request: { projectId: 'proj-1', modelId: 'model-1', versionId: 'v1' },
          apiMessagesContext: 'custom-ingest-context',
        })
      );
      await resultPromise;

      expect(projectModelsService.ingestModel).toHaveBeenCalledWith(
        expect.anything(),
        'custom-ingest-context'
      );
    });
  });

  describe('createModelSyncSignalR$', () => {
    it('should dispatch createSignalRHub action with project-scoped url', async () => {
      const resultPromise = firstValueFrom(effects.createModelSyncSignalR$);

      actions$.next(ProjectModelsActions.createModelSyncSignalR({ projectId: 'project-123' }));
      const result = await resultPromise;

      expect(result).toEqual(createSignalRHub({
        hubName: 'ModelsHub',
        url: 'http://test/model/modelshub?projectId=project-123',
        automaticReconnect: true,
      }));
    });
  });

  describe('disconnectModelSyncSignalR$', () => {
    it('should dispatch stopSignalRHub action with project-scoped url', async () => {
      const resultPromise = firstValueFrom(effects.disconnectModelSyncSignalR$);

      actions$.next(ProjectModelsActions.disconnectModelSyncSignalR({ projectId: 'project-123' }));
      const result = await resultPromise;

      expect(result).toEqual(stopSignalRHub({
        hubName: 'ModelsHub',
        url: 'http://test/model/modelshub?projectId=project-123',
      }));
    });
  });

  describe('startModelSync$', () => {
    it('should dispatch startModelSyncSuccess when API call succeeds', async () => {
      projectModelsService.syncModels.mockReturnValue(of({ projectId: 'project-123' }));

      const resultPromise = firstValueFrom(effects.startModelSync$);
      actions$.next(ProjectModelsActions.startModelSync({ projectId: 'project-123' }));
      const result = await resultPromise;

      expect(result).toEqual(ProjectModelsActions.startModelSyncSuccess({ projectId: 'project-123' }));
      expect(projectModelsService.syncModels).toHaveBeenCalledWith('project-123', API_CONTEXTS.sync);
    });

    it('should dispatch startModelSyncFailure when API call fails', async () => {
      projectModelsService.syncModels.mockReturnValue(throwError(() => new Error('sync error')));

      const resultPromise = firstValueFrom(effects.startModelSync$);
      actions$.next(ProjectModelsActions.startModelSync({ projectId: 'project-123' }));
      const result = await resultPromise;

      expect(result).toEqual(
        ProjectModelsActions.startModelSyncFailure({ projectId: 'project-123', error: 'sync error' })
      );
    });

    it('should use explicit apiMessagesContext when provided', async () => {
      projectModelsService.syncModels.mockReturnValue(of({ projectId: 'project-123' }));

      const resultPromise = firstValueFrom(effects.startModelSync$);
      actions$.next(
        ProjectModelsActions.startModelSync({ projectId: 'project-123', apiMessagesContext: 'sync-context' })
      );
      await resultPromise;

      expect(projectModelsService.syncModels).toHaveBeenCalledWith('project-123', 'sync-context');
    });
  });

  describe('modelSyncSignalRError$', () => {
    it('should map signalrError for model sync hub to modelSyncErrored', async () => {
      const resultPromise = firstValueFrom(effects.modelSyncSignalRError$);

      actions$.next(
        signalrError({
          hubName: 'ModelsHub',
          url: 'http://test/model/modelshub?projectId=project-123',
          error: 'hub error',
        }) as unknown as Action
      );
      const result = await resultPromise;

      expect(result).toEqual(ProjectModelsActions.modelSyncErrored({ projectId: '', error: 'hub error' }));
    });

  });

  describe('listenToModelSyncEvents$', () => {
    it('should emit a SignalR hub-not-found action when hub is not registered', async () => {

      const resultPromise = firstValueFrom(effects.listenToModelSyncEvents$);

      actions$.next(
        signalrHubUnstarted({
          hubName: 'ModelsHub',
          url: 'http://test/model/modelshub?projectId=project-123',
        }) as unknown as Action
      );
      const result = await resultPromise;

      expect(result).toEqual(
        expect.objectContaining({
          type: '@ngrx/signalr/hubNotFound',
          hubName: 'ModelsHub',
          url: 'http://test/model/modelshub?projectId=project-123',
        })
      );
    });
  });
});
