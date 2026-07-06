import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';
import { ProjectModelsService } from '../services/project-models.service';
import * as ProjectModelsActions from './project-models.actions';

@Injectable()
export class ProjectModelsEffects {
  private static readonly API_CONTEXTS = {
    search: 'project-models.model-list',
    searchByProject: 'project-models.model-list-by-project',
    snapshot: 'project-models.model-snapshot',
    ingest: 'project-models.model-ingest',
  } as const;

  private readonly actions$ = inject(Actions);
  private readonly projectModelsService = inject(ProjectModelsService);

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
}
