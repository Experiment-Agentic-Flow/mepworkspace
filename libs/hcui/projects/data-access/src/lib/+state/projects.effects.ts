import { map, switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ConnectProjectsClient } from '../services/connect-projects.client';
import * as ProjectsActions from './projects.actions';
import { ProjectsConfig } from '../config/projectsConfig';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Project } from 'trimble-connect-sdk';

@Injectable()
export class ProjectsEffects {

  constructor(
    private actions$: Actions<ProjectsActions.ProjectsActionsUnion>,
    private projectsClient: ConnectProjectsClient,
    private toastService: ToastService,
    private translocoService: TranslocoService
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

  createProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.createProject),
      switchMap(action => {
        return this.projectsClient.createProject(action.payload).pipe(
          map((project: Project) => ProjectsActions.createProjectSuccess(project)),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('projects.createProjectFailed'));
            return of(ProjectsActions.createProjectError());
          })
        );
      })
    )
  );
}
