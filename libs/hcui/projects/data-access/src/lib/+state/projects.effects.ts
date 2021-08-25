import { map, switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ConnectProjectsClient } from '../services/connect-projects.client';
import * as ProjectsActions from './projects.actions';
import { ProjectsConfig } from '../config/projectsConfig';
import { ProjectsService } from '../services/projects.service';

@Injectable()
export class ProjectsEffects {

  constructor(
    private actions$: Actions<ProjectsActions.ProjectsActionsUnion>,
    private projectsService: ProjectsService
  ) {}

  loadUserProjects$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.loadUserProjects),
      switchMap((action) => {
        return this.projectsService.getAllProjects().pipe(
          map((result) => {
            return ProjectsActions.loadUserProjectsSuccess({
              projects: result
            });
          }),
          catchError((error) => { 
            return of(
              ProjectsActions.loadUserProjectsFailure({
                errorMessage: error
              })
            );       
          })
        )
      })
    )
  );

}
