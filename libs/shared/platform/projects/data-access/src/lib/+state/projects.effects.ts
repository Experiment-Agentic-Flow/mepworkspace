import { Injectable } from '@angular/core';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import {
  NO_ACCESS,
  NO_PROJECT,
  Project,
  ProjectResponse,
  UserDetailsResponse,
} from '@hcworkspace/shared/platform/projects/model';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, OnInitEffects, createEffect, ofType } from '@ngrx/effects';
import { Action } from '@ngrx/store';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, concatMap, filter, map, switchMap, take, withLatestFrom } from 'rxjs/operators';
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
      switchMap(() => {
        return forkJoin([
          this.projectsService.getAllProjects(),
          this.projectsService.getCurrentUserRoleForAllProjects(),
        ]).pipe(
          withLatestFrom(this.projectsFacade.allUserProjects$),
          map(([[projectsResponse, roles], existingProjects]) => {
            const projects: Project[] = projectsResponse.map((projectResponse) => {
              const role = roles.find((r) => r.id === projectResponse.id);

              const project: Project = { ...projectResponse, currentUserRole: role?.role };

              if (!projectResponse.license) {
                // if we did not load licenses, use existing license info
                const existingProject = existingProjects.find((p) => p.id === projectResponse.id);
                project.license = existingProject?.license;
              }
              return project;
            });

            return ProjectsActions.loadProjectsSuccess({ projects });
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

  loadFullyLoadedProjects$ = createEffect(() =>
    this.actions$.pipe(
      filter(() => {
        // some ProjectService overrides (such as spdui's) do not implement this method
        return 'getFullyLoadedProjects' in this.projectsService;
      }),
      ofType(ProjectsActions.loadProjectsSuccess),
      filter((action) => {
        // only load with license if some projects don't have license
        return action.projects.some((project) => !project.license);
      }),
      switchMap(() => {
        return this.projectsService.getFullyLoadedProjects().pipe(
          withLatestFrom(this.projectsFacade.allUserProjects$),
          map(([fullyLoadedProjects, existingProjects]) => {
            const projects: Project[] = fullyLoadedProjects.map((projectResponse) => {
              const existingProject = existingProjects.find((p) => p.id === projectResponse.id);

              const project: Project = { ...projectResponse, currentUserRole: existingProject?.currentUserRole };

              return project;
            });

            return ProjectsActions.loadFullyLoadedProjectsSuccess({ projects });
          }),
          catchError((error) => {
            return of(ProjectsActions.loadFullyLoadedProjectsFailure({ error }));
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
                if (account.accountId === action.accountId) {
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
          concatMap((projectResponse: ProjectResponse) => {
            const project: Project = { ...projectResponse, currentUserRole: 'ADMIN' };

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
          concatMap((projectResponse: ProjectResponse) => {
            const project: Project = { ...projectResponse, currentUserRole: action.payload.currentUserRole };

            if (usersToAdd.length === 0 && usersToRemove.length === 0) {
              return of(ProjectsActions.editProjectSuccess(project));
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

                return ProjectsActions.editProjectSuccess(project);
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
        const existingProject = this.projectsFacade.allUserProjects().find((p) => p.id === action.projectId);

        if (existingProject) {
          return of(ProjectsActions.getProjectSuccess({ project: existingProject }));
        }

        return forkJoin([
          this.projectsService.getProject(action.projectId).pipe(
            catchError((error) => {
              if (error.error.errorcode === 'USER_NOT_IN_PROJECT') {
                return of(ProjectsActions.setProjectWithoutAccess(action.projectId));
              }
              if (error.error.errorcode === 'PROJECT_DELETED') {
                return of(ProjectsActions.handleDeletedProject(action.projectId));
              }
              return of(ProjectsActions.getProjectFailure({ errorMessage: error, projectId: action.projectId }));
            })
          ),
          this.projectsService.getCurrentUserRoleForAllProjects(),
        ]).pipe(
          map(([projectResponseOrAction, roles]) => {
            // if the first call returned an action, return it instead of mapping the response
            if ('type' in projectResponseOrAction) {
              // action
              return projectResponseOrAction;
            }

            const role = roles.find((r) => r.id === projectResponseOrAction.id);
            const project: Project = { ...projectResponseOrAction, currentUserRole: role?.role };

            return ProjectsActions.getProjectSuccess({ project });
          }),
          catchError((error) => {
            return of(ProjectsActions.getProjectFailure({ errorMessage: error, projectId: action.projectId }));
          })
        );
      })
    )
  );

  getFilesAndFolders$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.getFilesAndFolders),
      switchMap(() => {
        return this.projectsFacade.selectedProject$.pipe(
          filter((selectedProject) =>
            Boolean(
              selectedProject &&
                selectedProject.id &&
                selectedProject.id !== NO_PROJECT &&
                selectedProject.access !== NO_ACCESS
            )
          ),
          take(1),
          switchMap((selectedProject) => {
            const selectedProjectId = selectedProject.id;
            return this.projectsService.getFilesAndFolders(selectedProjectId).pipe(
              map((result) => {
                return ProjectsActions.getFilesAndFoldersSuccess({
                  projectId: selectedProjectId,
                  filesAndFolders: result.items,
                });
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
        return this.profilesService.createAddress(action.createAddressRequest, action.projectId).pipe(
          map((response) => {
            return ProjectsActions.createAddressSuccess({ addressId: response.body['addressId'] });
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
        return ProjectsActions.loadAddress({ addressId: action.addressId });
      })
    )
  );

  getAddress$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.loadAddress),
      switchMap((action) => {
        return this.profilesService.getAddressByUuid(action.addressId).pipe(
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
        return this.profilesService.updateAddress(action.uuid, action.updateAddressRequest, action.projectId).pipe(
          map((response) => {
            if (response.status === 200) {
              return ProjectsActions.updateAddressSuccess({ addressId: action.uuid });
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
        return ProjectsActions.loadAddress({ addressId: action.addressId });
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
}
