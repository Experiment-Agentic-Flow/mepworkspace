import { Injectable } from '@angular/core';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { ProjectResponse, UserDetailsResponse } from '@hcworkspace/shared/platform/projects/model';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, OnInitEffects, createEffect, ofType } from '@ngrx/effects';
import { Action } from '@ngrx/store';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, concatMap, filter, map, mergeMap, switchMap, take } from 'rxjs/operators';
import { ProfilesService } from '../services/profiles.service';
import { ProjectsService } from '../services/projects.service';
import * as ProjectsActions from './projects.actions';
import { ProjectsFacade } from './projects.facade';

@Injectable()
export class ProjectsEffects implements OnInitEffects {
  constructor(
    protected actions$: Actions<ProjectsActions.ProjectsActionsUnion>,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    protected projectsService: ProjectsService,
    protected profilesService: ProfilesService,
    protected projectsFacade: ProjectsFacade
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: ProjectsActions.projectsEffectsInit.type };
  }

  loadProjects$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.loadProjects),
      switchMap((action) => {
        return forkJoin([
          this.projectsService.getAllProjects(),
          this.projectsService.getCurrentUserRoleForAllProjects(),
        ]).pipe(
          map(([projects, roles]) => {
            projects.map((p) => (p.currentUserRole = roles.find((r) => r.id === p.id)?.role));

            return ProjectsActions.loadProjectsSuccess({
              projects: projects,
            });
          }),
          catchError((error) => {
            return of(
              ProjectsActions.loadProjectsFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );

  loadUsersForProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.loadUsersForProject),
      switchMap((action) => {
        return this.projectsService.getUsersForProject(action.projectId).pipe(
          map((projectUsers: UserDetailsResponse[]) => {
            return ProjectsActions.loadUsersForProjectSuccess({
              users: projectUsers,
            });
          }),
          catchError((error) => {
            return of(
              ProjectsActions.loadUsersForProjectFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );

  setCustomersConnectLicenseId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.setCustomersConnectLicenseId),
      switchMap((action) => {
        return this.projectsService.getConnectLicenses().pipe(
          map((result) => {
            let licenseId = '';
            result.forEach((license) => {
              license.accounts.forEach((account) => {
                if (account.accountId === action.accountId && license.sku === action.productSku) {
                  licenseId = license.id;
                }
              });
            });

            if (licenseId) {
              return ProjectsActions.setCustomersConnectLicenseIdSuccess({ licenseId });
            } else {
              return ProjectsActions.setCustomersConnectLicenseIdFailure({
                errorMessage: 'Unable to find license Id',
              });
            }
          }),
          catchError((error) => {
            return of(
              ProjectsActions.setCustomersConnectLicenseIdFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );

  createProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.createProject),
      concatMap((action) => {
        return this.projectsService.createProject(action.payload.project).pipe(
          concatMap((project: ProjectResponse) => {
            project.currentUserRole = 'ADMIN';
            if (!action.payload.usersToAdd || action.payload.usersToAdd.length < 1) {
              return of(ProjectsActions.createProjectSuccess(project));
            } else {
              const users$: Observable<any>[] = [];
              action.payload.usersToAdd.forEach((user) => {
                const user$ = this.projectsService.addUsersToProject(project.id, user).pipe(
                  map(() => null),
                  catchError(() => {
                    return of(user.email);
                  })
                );
                users$.push(user$);
              });

              return forkJoin(users$).pipe(
                map((failedUsers) => {
                  const filteredUsers = failedUsers.filter((a) => a);

                  if (filteredUsers.length > 0) {
                    const errorMessage =
                      this.translocoService.translate('projects.failedToInvitePeopleToProject') +
                      filteredUsers.join(', ');
                    this.toastService.error(errorMessage, '', 5000);
                  }
                  return ProjectsActions.createProjectSuccess(project);
                })
              );
            }
          }),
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
      concatMap((action) => {
        const usersToAdd = action.payload.usersToAdd;
        const usersToRemove = action.payload.usersToRemove;

        return this.projectsService.editProject(action.payload.project).pipe(
          concatMap((project: ProjectResponse) => {
            //Set the current user role as this isnt returned in the project response.
            project.currentUserRole = action.payload.currentUserRole;

            if (usersToAdd.length === 0 && usersToRemove.length === 0) {
              return action.payload.resetProject
                ? of(ProjectsActions.editProjectSuccessWithReset(project))
                : of(ProjectsActions.editProjectSuccess(project));
            }

            const addUsers$ = usersToAdd.map((user) =>
              this.projectsService
                .addUsersToProject(project.id, user)
                .pipe(catchError(() => of({ addFail: user.email })))
            );

            const removeUsers$ = usersToRemove.map((user) =>
              this.projectsService
                .removeUserFromProject(project.id, user.id)
                .pipe(catchError(() => of({ removeFail: user.email })))
            );

            const combinedRequests = [...removeUsers$, ...addUsers$];

            return forkJoin(combinedRequests).pipe(
              map((combinedResponses) => {
                // Remove nulls in the array (comes from the delete requests)
                combinedResponses = combinedResponses.filter((response) => !!response);
                const failedToAdd = combinedResponses
                  .filter((response) => !!response?.addFail)
                  .map((response) => response.addFail);
                const failedToRemove = combinedResponses
                  .filter((response) => !!response?.removeFail)
                  .map((response) => response.removeFail);

                const combinedErrorMessages: string[] = [];
                if (failedToAdd.length > 0) {
                  const failedToAddMsg =
                    this.translocoService.translate('projects.failedToInvitePeopleToProject') + failedToAdd.join(', ');
                  combinedErrorMessages.push(failedToAddMsg);
                }

                if (failedToRemove.length > 0) {
                  const failedToRemoveMsg =
                    this.translocoService.translate('projects.failedToRemovePeopleFromProject') +
                    failedToRemove.join(', ');
                  combinedErrorMessages.push(failedToRemoveMsg);
                }

                if (combinedErrorMessages.length > 0) {
                  this.toastService.error('', '', 5000, combinedErrorMessages);
                }

                return action.payload.resetProject
                  ? ProjectsActions.editProjectSuccessWithReset(project)
                  : ProjectsActions.editProjectSuccess(project);
              })
            );
          }),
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
      switchMap((action) => {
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

  getProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.getProject),
      switchMap((action) => {
        return this.projectsService.getProject(action.projectId).pipe(
          map((project) => {
            return ProjectsActions.getProjectSuccess({ project });
          }),
          catchError((error) => {
            return of(ProjectsActions.getProjectFailure({ errorMessage: error }));
          })
        );
      })
    )
  );

  requestAccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.requestAccess),
      switchMap((action) => {
        return this.projectsService.requestAccess(action.projectId).pipe(
          map(() => {
            const successMessage = this.translocoService.translate('projects.requestSent');
            this.toastService.success(successMessage, '', 5000);
            return ProjectsActions.requestAccessSuccess();
          }),
          catchError((error) => {
            const errorMessage = this.translocoService.translate('projects.failedToSendRequestForAccess');
            this.toastService.error(errorMessage, '', 5000);
            return of(ProjectsActions.requestAccessFailure({ errorMessage: error }));
          })
        );
      })
    )
  );

  getFilesAndFolders$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.getFilesAndFolders),
      switchMap(() => {
        return this.projectsFacade.selectedProjectId$.pipe(
          filter((selectedProjectId) => Boolean(selectedProjectId)),
          take(1),
          switchMap((selectedProjectId) => {
            return this.projectsService.getFilesAndFolders(selectedProjectId).pipe(
              map((result) => {
                return ProjectsActions.getFilesAndFoldersSuccess({ filesAndFolders: result.items });
              }),
              catchError((error) => {
                return of(ProjectsActions.getFilesAndFoldersFailure({ error }));
              })
            );
          })
        );
      })
    )
  );

  createAddress$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.createAddress),
      switchMap((action) => {
        return this.profilesService.createAddress(action.createAddressRequest).pipe(
          map((response) => {
            return ProjectsActions.createAddressSuccess({ uuid: response.body['uuid'] });
          }),
          catchError((error) => {
            return of(ProjectsActions.createAddressFailure({ errorMessage: error }));
          })
        );
      })
    )
  );

  createAddressSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.createAddressSuccess),
      map((action) => {
        return ProjectsActions.loadAddress({ uuid: action.uuid });
      })
    )
  );

  getAddress$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.loadAddress),
      switchMap((action) => {
        return this.profilesService.getAddressByUuid(action.uuid).pipe(
          map((address) => {
            return ProjectsActions.loadAddressSuccess({ addressResponse: address });
          }),
          catchError((error) => {
            return of(ProjectsActions.loadAddressFailure({ errorMessage: error }));
          })
        );
      })
    )
  );

  updateAddress$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.updateAddress),
      switchMap((action) => {
        return this.profilesService.updateAddress(action.uuid, action.updateAddressRequest).pipe(
          map((response) => {
            if (response.status === 202) {
              return ProjectsActions.updateAddressSuccess({ uuid: action.uuid });
            } else {
              return ProjectsActions.updateAddressFailure({ errorMessage: response.body });
            }
          }),
          catchError((error) => {
            return of(ProjectsActions.updateAddressFailure({ errorMessage: error }));
          })
        );
      })
    )
  );

  updateAddressSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.updateAddressSuccess),
      map((action) => {
        return ProjectsActions.loadAddress({ uuid: action.uuid });
      })
    )
  );

  deleteAddress$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.deleteAddress),
      switchMap((action) => {
        return this.profilesService.deleteAddress(action.uuid).pipe(
          map((response) => {
            if (response.status === 202) {
              return ProjectsActions.deleteAddressSuccess({ uuid: action.uuid });
            } else {
              return ProjectsActions.deleteAddressFailure({ errorMessage: response.body });
            }
          }),
          catchError((error) => {
            return of(ProjectsActions.deleteAddressFailure({ errorMessage: error }));
          })
        );
      })
    )
  );

  clearSelectedProjectOnCreateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.createProjectSuccess),
      mergeMap(() => {
        return [ProjectsActions.clearSelectedProjectUsers(), ProjectsActions.resetSelectedProject()];
      })
    )
  );

  clearSelectedProjectOnEditSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.editProjectSuccessWithReset),
      mergeMap(() => {
        return [ProjectsActions.clearSelectedProjectUsers(), ProjectsActions.resetSelectedProject()];
      })
    )
  );

  clearSelectedProjectOnDeleteSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.deleteProjectSuccess),
      mergeMap(() => {
        return [ProjectsActions.clearSelectedProjectUsers(), ProjectsActions.resetSelectedProject()];
      })
    )
  );
}
