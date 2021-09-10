import { map, switchMap, catchError, concatMap } from 'rxjs/operators';
import { forkJoin, Observable, of } from 'rxjs';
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

  createProject$ = createEffect(() => this.actions$.pipe(
    ofType(ProjectsActions.createProject),
    concatMap((action) => {
      return this.projectsService.createProject(action.payload).pipe(
        concatMap((project: ProjectResponse) => {
          if(!action.payload.users || action.payload.users.length < 1){
            return of(ProjectsActions.createProjectSuccess(project));
          }
          else{
            const users$: Observable<any>[] = [];
            action.payload.users.forEach(user => {
              const user$ = this.projectsService.addUsersToProject(project.id, user).pipe(
                map(() => null),
                catchError(() => {
                  return of(user.email);
                })
              );
              users$.push(user$);
            })

            return forkJoin(users$).pipe(
              map((failedUsers) => {
                const filteredUsers = failedUsers.filter((a) => a);

                if(filteredUsers.length > 0){
                  const errorMessage = this.translocoService.translate('projects.failedToInvitePeopleToProject') +  filteredUsers.join(', ');
                  this.toastService.error(errorMessage,"",5000);
                  //console.error(errorMessage);
                }
                return ProjectsActions.createProjectSuccess(project);
              }),            
            );
          }
        }),
        catchError(() => {
          this.toastService.error(this.translocoService.translate('projects.saveProjectFailed'));
          return  of(ProjectsActions.createProjectError());
        }))
    }),
  ));
  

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
