import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@ngrx/router-store/data-persistence';
import { of } from 'rxjs';
import { catchError, map, mapTo, switchMap, withLatestFrom } from 'rxjs/operators';

import * as ProjectActions from './project.actions';
import { Project } from '../models/project.models';
import { ViewProjectService } from '../services/viewproject.services';
import { CreateEventService } from '../services/createevents.services';

@Injectable()
export class ProjectEffects {
  initializeProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectActions.initializeProject),
      switchMap((action) => {
        return this.viewProjectService.getProject(action.projectId).pipe(
          map((response: Project) =>
            ProjectActions.initializeProjectSuccess({ projectId: action.projectId, project: response })
          ),
          catchError((error) => of(ProjectActions.initializeProjectFailure({ error })))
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

  constructor(
    private readonly actions$: Actions,
    private readonly viewProjectService: ViewProjectService,
    private readonly createEventService: CreateEventService
  ) {}
}
