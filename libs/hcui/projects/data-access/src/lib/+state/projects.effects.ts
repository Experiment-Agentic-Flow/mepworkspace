import { map, switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ProjectsActions from './projects.actions';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { ProjectsService } from '../services/projects.service';
import { ProjectResponse } from '@hcworkspace/hcui/projects/model';

@Injectable()
export class ProjectsEffects {

  constructor(
    private actions$: Actions<ProjectsActions.ProjectsActionsUnion>,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private projectsService: ProjectsService
  ) {}

  loadUserProjects$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.loadUserProjects),
      switchMap((action) => {
        return this.projectsService.getAllProjects().pipe(
          map((projects: ProjectResponse[]) => {
            const filteredProjects = projects.filter(proj => {
              return proj.license.accounts.some(a => a.accountId === action.accountId);
            });
            return ProjectsActions.loadUserProjectsSuccess({
              projects: filteredProjects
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
              ProjectsActions.setCustomersConnectLicenseIdFailure({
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
        return this.projectsService.createProject(action.payload).pipe(
          map((project: ProjectResponse) => ProjectsActions.createProjectSuccess(project)),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('projects.saveProjectFailed'));
            return of(ProjectsActions.createProjectError());
          })
        );
      })
    )
  );

  editProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.editProject),
      switchMap(action => {
        return this.projectsService.editProject(action.payload).pipe(
          map((project: ProjectResponse) => ProjectsActions.editProjectSuccess(project)),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('projects.saveProjectFailed'));
            return of(ProjectsActions.editProjectError());
          })
        );
      })
    )
  );

  deleteProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.deleteProject),
      switchMap(action => {
        return this.projectsService.deleteProject(action.payload).pipe(
          map(() => ProjectsActions.deleteProjectSuccess(action.payload)),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('projects.deleteProjectFailed'));
            return of(ProjectsActions.deleteProjectError());
          })
        );
      })
    )
  );
}
