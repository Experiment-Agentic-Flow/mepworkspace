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
import { ProjectsService } from '../services/projects.service';

@Injectable()
export class ProjectsEffects {

  constructor(
    private actions$: Actions<ProjectsActions.ProjectsActionsUnion>,
    private projectsClient: ConnectProjectsClient,
    private toastService: ToastService,
    private translocoService: TranslocoService,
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

  setCustomersConnectLicenseId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.setCustomersConnectLicenseId),
      switchMap((action) => {
        return this.projectsService.getUsersConnectLicenses().pipe(
          map((result) => {
            let licenseId = "";
            result.forEach(license => {
              license.accounts.forEach(account => {
                if (account.accountId === action.accountId){
                  licenseId = license.id; 
                }
              });
            });

            if (licenseId){
              return ProjectsActions.setCustomersConnectLicenseIdSuccess({licenseId});
            }
            else{
              return ProjectsActions.setCustomersConnectLicenseIdFailure({
                errorMessage: "Unable to find license Id"     
              })        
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
