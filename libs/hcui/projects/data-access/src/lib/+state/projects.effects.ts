import { map, switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ConnectProjectsClient } from '../services/connect-projects.client';
import * as ProjectsActions from './projects.actions';
import { ProjectsConfig } from '../config/projectsConfig';

@Injectable()
export class ProjectsEffects {

  constructor(
    private actions$: Actions<ProjectsActions.ProjectsActionsUnion>,
    private projectsClient: ConnectProjectsClient,
    @Inject(ProjectsConfig) private projectsConfig: ProjectsConfig
  ) {}

  loadUserProjects$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.loadUserProjects),
      switchMap((action) => {
        return this.projectsClient.listAllProjects().pipe(
          map((result) => {
            if(result.response.ok){
              return ProjectsActions.loadUserProjectsSuccess({
                projects: result.data
              });
            }
            else {
              return ProjectsActions.loadUserProjectsFailure({
                errorMessage: result.response.statusText
              });
            }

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
