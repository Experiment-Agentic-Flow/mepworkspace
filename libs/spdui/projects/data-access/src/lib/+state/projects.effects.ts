import { Injectable } from '@angular/core';
import { ProfilesService, ProjectsActions, ProjectsEffects, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { SharedProjectsDesktopUiProjectsFacade } from './projects.facade';
import { forkJoin, Observable, of } from 'rxjs';
import { catchError, map, concatMap } from 'rxjs/operators';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

@Injectable()
export class SharedProjectsDesktopUiProjectsEffects extends ProjectsEffects {
  constructor(
    protected actions$: Actions<ProjectsActions.ProjectsActionsUnion>,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    protected projectsService: ProjectsService,
    protected profilesService: ProfilesService,
    protected projectsFacade: SharedProjectsDesktopUiProjectsFacade,
    protected messageHandler: DotNetRequestMessageService
  ) {
    super(actions$, toastService, translocoService, projectsService, profilesService, projectsFacade);
  }

  createProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.createProject),
      concatMap((action) => {
        return this.projectsService.createProject(action.payload.project).pipe(
          concatMap((project: ProjectResponse) => {
            project.currentUserRole = 'ADMIN';
            this.messageHandler.sendRequest('OnProjectCreated', [project.id]);
            this.projectsFacade.setSelectedProjectEvent({ event: 'OnProjectCreated', projectId: project.id });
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
          catchError((error) => {
            this.messageHandler.sendRequest('OnError', [error.message]);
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
          catchError((error) => {
            this.messageHandler.sendRequest('OnError', [error.message]);
            this.toastService.error(this.translocoService.translate('projects.saveProjectFailed'));
            return of(ProjectsActions.editProjectError());
          })
        );
      })
    )
  );
}
