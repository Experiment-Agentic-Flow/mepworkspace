import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@ngrx/router-store/data-persistence';
import { of } from 'rxjs';
import { catchError, concatMap, map, mapTo, mergeMap, switchMap, withLatestFrom } from 'rxjs/operators';

import * as ProjectActions from './project.actions';
import { CreateProjectResponse, Project, ProjectCalculation } from '../models/project.models';
import { ViewProjectService } from '../services/viewproject.services';
import { CreateEventService } from '../services/createevents.services';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable()
export class ProjectEffects {
  getProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectActions.initializeProject),
      switchMap((action) => {
        return this.viewProjectService.getProject(action.projectId).pipe(
          map((response: Project) =>
            ProjectActions.initializeProjectSuccess({ projectId: action.projectId, project: response })
          ),
          catchError((errorResponse: HttpErrorResponse) =>
            of(
              ProjectActions.initializeProjectFailure({
                error: `${errorResponse.status}: ${errorResponse.error}`,
              })
            )
          )
        );
      })
    )
  );

  getMyProjects$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectActions.initializeMyProjects),
      switchMap((action) => {
        return this.viewProjectService.getMyProjects().pipe(
          map((response: string[]) => ProjectActions.initializeMyProjectsSuccess({ projectIds: response })),
          catchError((error) => of(ProjectActions.initializeMyProjectsFailure({ error })))
        );
      })
    )
  );

  getProjectCalculations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectActions.initializeProjectCalculation),
      switchMap((action) =>
        this.viewProjectService.getProjectCalculations(action.projectId).pipe(
          map((response: ProjectCalculation) =>
            ProjectActions.initializeProjectCalculationSuccess({
              projectId: action.projectId,
              projectCalculation: response,
            })
          ),
          catchError((errorResponse: HttpErrorResponse) =>
            of(
              ProjectActions.initializeProjectCalculationFailure({
                error: `${errorResponse.status}: ${errorResponse.error}`,
              })
            )
          )
        )
      )
    )
  );

  deleteProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectActions.deleteProject),
      switchMap((action) => {
        return this.createEventService.deleteProject(action.projectId).pipe(
          map((response: string) => ProjectActions.deleteProjectSuccess({ projectId: action.projectId })),
          catchError((error) => of(ProjectActions.deleteProjectFailure({ error })))
        );
      })
    )
  );

  deleteComponent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectActions.deleteComponent),
      switchMap((action) => {
        return this.createEventService.deleteComponent(action.projectId, action.componentId).pipe(
          map((response: string) =>
            ProjectActions.deleteComponentSuccess({ projectId: action.projectId, componentId: action.componentId })
          ),
          catchError((error) => of(ProjectActions.deleteComponentFailure({ error })))
        );
      })
    )
  );

  addComponent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectActions.addComponent),
      switchMap((action) => {
        return this.createEventService.addComponent(action.projectId, action.componentType).pipe(
          map((response: string) =>
            ProjectActions.addComponentSuccess({
              projectId: action.projectId,
              componentId: action.componentType,
              componentType: action.componentType,
            })
          ),
          catchError((error) => of(ProjectActions.deleteComponentFailure({ error })))
        );
      })
    )
  );

  createConnection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectActions.createConnection),
      switchMap((action) => {
        return this.createEventService
          .createConnection(
            action.projectId,
            action.component1Id,
            action.component1ConnectorId,
            action.component2Id,
            action.component2ConnectorId
          )
          .pipe(
            map((response: string) => ProjectActions.createConnectionSuccess({ projectId: action.projectId })),
            catchError((error) => of(ProjectActions.createConnectionFailure({ error })))
          );
      })
    )
  );

  deleteConnection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectActions.deleteConnection),
      switchMap((action) => {
        return this.createEventService
          .deleteConnection(
            action.projectId,
            action.component1Id,
            action.component1ConnectorId,
            action.component2Id,
            action.component2ConnectorId
          )
          .pipe(
            map((response: string) => ProjectActions.deleteConnectionSuccess({ projectId: action.projectId })),
            catchError((error) => of(ProjectActions.deleteConnectionFailure({ error })))
          );
      })
    )
  );

  createProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectActions.createProject),
      switchMap((action) => {
        return this.createEventService.createProject(action.name, action.regulation).pipe(
          map((response: CreateProjectResponse) =>
            ProjectActions.createProjectSuccess({
              projectId: response.projectId,
            })
          ),
          catchError((error) => of(ProjectActions.createProjectFailure({ error })))
        );
      })
    )
  );

  calculateProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectActions.requestCalculate),
      switchMap((action) => {
        return this.createEventService.calculateProject(action.projectId, action.networkIds).pipe(
          map((response: string) =>
            ProjectActions.requestCalculateSuccess({
              projectId: action.projectId,
              response: response,
            })
          ),
          catchError((errorResponse: HttpErrorResponse) =>
            of(
              ProjectActions.requestCalculateFailure({
                error: `${errorResponse.status}: ${errorResponse.error}`,
              })
            )
          )
        );
      })
    )
  );

  constructor(
    private readonly actions$: Actions,
    private readonly viewProjectService: ViewProjectService,
    private readonly createEventService: CreateEventService
  ) {}
}
