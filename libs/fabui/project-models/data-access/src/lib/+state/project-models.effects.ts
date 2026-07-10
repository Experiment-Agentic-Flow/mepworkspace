import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, filter, map, merge, mergeMap, of } from 'rxjs';
import {
  HubAction,
  createSignalRHub,
  signalrError,
  signalrHubUnstarted,
  startSignalRHub,
  stopSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { ProjectModelsService } from '../services/project-models.service';
import * as ProjectModelsActions from './project-models.actions';
import { ProjectModelsDataAccessConfig } from '../config/project-models.config';

const MODEL_SYNC_COMPLETED_EVENT = 'ModelSyncCompleted';
const MODEL_SYNC_ERROR_EVENT = 'ModelSyncError';

@Injectable()
export class ProjectModelsEffects {
  private static readonly API_CONTEXTS = {
    search: 'project-models.model-list',
    searchByProject: 'project-models.model-list-by-project',
    snapshot: 'project-models.model-snapshot',
    ingest: 'project-models.model-ingest',
    sync: 'project-models.model-sync',
  } as const;

  private readonly actions$ = inject(Actions);
  private readonly actionsHub$ = inject(Actions<HubAction>);
  private readonly projectModelsService = inject(ProjectModelsService);
  private readonly config = inject(ProjectModelsDataAccessConfig);

  private createModelSyncHub(projectId: string) {
    return {
      url: `${this.config.modelSyncHubUrl}?projectId=${projectId}`,
      hubName: this.config.modelSyncHubName,
      automaticReconnect: true,
    };
  }

  private getModelSyncHubIdentifier(projectId: string) {
    return {
      url: `${this.config.modelSyncHubUrl}?projectId=${projectId}`,
      hubName: this.config.modelSyncHubName,
    };
  }

  searchModels$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectModelsActions.searchModels),
      mergeMap((action) =>
        this.projectModelsService
          .searchModels(action.request, action.apiMessagesContext ?? ProjectModelsEffects.API_CONTEXTS.search)
          .pipe(
            map((response) =>
              ProjectModelsActions.searchModelsSuccess({
                models: response.data ?? [],
                pagination: response.pagination ?? {},
              })
            ),
            catchError((error) =>
              of(ProjectModelsActions.searchModelsFailure({ error: error?.message ?? String(error) }))
            )
          )
      )
    )
  );

  searchModelsByProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectModelsActions.searchModelsByProject),
      mergeMap((action) =>
        this.projectModelsService
          .searchModelsByProject(
            action.projectId,
            action.request,
            action.apiMessagesContext ?? ProjectModelsEffects.API_CONTEXTS.searchByProject
          )
          .pipe(
            map((response) =>
              ProjectModelsActions.searchModelsByProjectSuccess({
                models: response.data ?? [],
                pagination: response.pagination ?? {},
              })
            ),
            catchError((error) =>
              of(ProjectModelsActions.searchModelsByProjectFailure({ error: error?.message ?? String(error) }))
            )
          )
      )
    )
  );

  snapshotModel$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectModelsActions.snapshotModel),
      mergeMap((action) =>
        this.projectModelsService
          .snapshotModel(action.request, action.apiMessagesContext ?? ProjectModelsEffects.API_CONTEXTS.snapshot)
          .pipe(
            map((response) => ProjectModelsActions.snapshotModelSuccess({ response })),
            catchError((error) =>
              of(ProjectModelsActions.snapshotModelFailure({ error: error?.message ?? String(error) }))
            )
          )
      )
    )
  );

  ingestModel$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectModelsActions.ingestModel),
      mergeMap((action) =>
        this.projectModelsService
          .ingestModel(action.request, action.apiMessagesContext ?? ProjectModelsEffects.API_CONTEXTS.ingest)
          .pipe(
            map((response) => ProjectModelsActions.ingestModelSuccess({ response })),
            catchError((error) =>
              of(ProjectModelsActions.ingestModelFailure({ error: error?.message ?? String(error) }))
            )
          )
      )
    )
  );

  createModelSyncSignalR$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectModelsActions.createModelSyncSignalR),
      map(({ projectId }) => createSignalRHub(this.createModelSyncHub(projectId)))
    )
  );

  disconnectModelSyncSignalR$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectModelsActions.disconnectModelSyncSignalR),
      map(({ projectId }) => stopSignalRHub(this.getModelSyncHubIdentifier(projectId)))
    )
  );

  startModelSync$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectModelsActions.startModelSync),
      mergeMap((action) =>
        this.projectModelsService
          .syncModels(action.projectId, action.apiMessagesContext ?? ProjectModelsEffects.API_CONTEXTS.sync)
          .pipe(
            map((response) =>
              ProjectModelsActions.startModelSyncSuccess({ projectId: response.projectId ?? action.projectId })
            ),
            catchError((error) =>
              of(
                ProjectModelsActions.startModelSyncFailure({
                  projectId: action.projectId,
                  error: error?.message ?? String(error),
                })
              )
            )
          )
      )
    )
  );

  listenToModelSyncEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName === this.config.modelSyncHubName),
      switchMapHubToAction(({ hub }) => {
        const onModelSyncCompleted$ = hub
          .on<{ projectId: string; addedCount?: number; deletedCount?: number }>(MODEL_SYNC_COMPLETED_EVENT)
          .pipe(
            map((payload) =>
              ProjectModelsActions.modelSyncCompleted({
                projectId: payload.projectId,
                addedCount: payload.addedCount ?? 0,
                deletedCount: payload.deletedCount ?? 0,
              })
            )
          );

        const onModelSyncError$ = hub
          .on<{ projectId: string; errorMessage?: string; message?: string }>(MODEL_SYNC_ERROR_EVENT)
          .pipe(
            map((payload) =>
              ProjectModelsActions.modelSyncErrored({
                projectId: payload.projectId,
                error: payload.errorMessage ?? payload.message ?? 'Model sync failed',
              })
            )
          );

        return merge(onModelSyncCompleted$, onModelSyncError$, of(startSignalRHub(hub)));
      })
    )
  );

  modelSyncSignalRError$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrError),
      filter((action) => action.hubName === this.config.modelSyncHubName),
      map((action) =>
        ProjectModelsActions.modelSyncErrored({
          projectId: '',
          error: action.error ?? 'Model sync SignalR error',
        })
      )
    )
  );
}
