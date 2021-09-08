import { map, switchMap, catchError } from 'rxjs/operators';
import { forkJoin, Observable, of } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ProjectsActions from './projects.actions';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Project } from 'trimble-connect-sdk';
import { ProjectsService } from '../services/projects.service';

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
    switchMap((action) => {
      return this.projectsService.createProject(action.payload).pipe(
        switchMap((project) => {

          const users$: Observable<any>[] = [];
          action.payload.users.forEach(user => {
            const user$ = this.projectsService.addUsersToProject(project.id, user);
            users$.push(user$);
          })


          return forkJoin(users$).pipe(
            map(() => ProjectsActions.createProjectSuccess(project))
            //catchError(() => of(ProjectsActions.createProjectError()))
          );
        }),
        catchError(() => {
          this.toastService.error(this.translocoService.translate('projects.saveProjectFailed'));
          return  of(ProjectsActions.createProjectError());
        }))
    }),
  ));

  // oldcreateProject$ = createEffect(() => this.actions$.pipe(
  //   ofType(ProjectsActions.createProject),
  //   switchMap((action) => {
  //     return this.projectsService.createProject(action.payload).pipe(
  //       switchMap((project) => {

  //         const users$: Observable<any>[] = [];
  //         action.payload.users.forEach(user => {
  //           const user$ = this.projectsService.addUsersToProject(project.id, action.payload.users);
  //           users$.push(user$);
  //         })


  //         return this.projectsService.addUsersToProject(project.id, action.payload.users).pipe(
  //           map((project: Project) => ProjectsActions.createProjectSuccess(project))
  //           //catchError(() => of(ProjectsActions.createProjectError()))
  //         );
  //       }),
  //       catchError(() => {
  //         this.toastService.error(this.translocoService.translate('projects.saveProjectFailed'));
  //         return  of(ProjectsActions.createProjectError());
  //       }))
  //   }),
  // ));

  editProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.editProject),
      switchMap(action => {
        return this.projectsService.editProject(action.payload).pipe(
          map((project: Project) => ProjectsActions.editProjectSuccess(project)),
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
