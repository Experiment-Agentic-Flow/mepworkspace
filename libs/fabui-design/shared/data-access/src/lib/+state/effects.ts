import { Injectable } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';
import * as DataAccessActions from './actions';
import { formatApiError } from './api-error.util';
import { DataAccessService } from './service';

function classifyProjectsError(error: unknown): string {
  const maybeError = error as { status?: number; error?: unknown };
  if (maybeError?.status === 0) {
    return 'Unable to reach project API (network/CORS). Verify corsaURI and backend CORS policy.';
  }
  return formatApiError('getProjects', error);
}

@Injectable()
export class DataAccessEffects {
  getPicklists$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DataAccessActions.getPicklists),
      mergeMap((action) =>
        this.dataAccessService.getPicklists(action.listNames).pipe(
          map((lists) => DataAccessActions.getPicklistsSuccess({ lists })),
          catchError((error) => {
            this.mepToastService.error('Error retrieving picklists', 'toastError-getPicklists', 5000);
            return of(DataAccessActions.getPicklistsFailure({ error }));
          })
        )
      )
    )
  );

  // *** IMPORTANT ***
  // The following are currently only used by the Sandbox projects component and will be dropped in the future...

  getSampleStrings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DataAccessActions.getSampleStrings),
      mergeMap(() =>
        this.dataAccessService.getSampleStrings().pipe(
          map((strings: string[]) => DataAccessActions.getSampleStringsSuccess({ strings })),
          catchError((error) => of(DataAccessActions.getSampleStringsFailure({ error })))
        )
      )
    )
  );

  getProjects$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DataAccessActions.getProjects),
      mergeMap((action) =>
        this.dataAccessService.getProjects(action.page, action.pageSize).pipe(
          map((response) => {
            return DataAccessActions.getProjectsSuccess({
              response,
              append: (action.page || 1) > 1,
            });
          }),
          catchError((error) => {
            const userMsg = 'Error retrieving projects - ' + classifyProjectsError(error);
            this.mepToastService.error(userMsg, 'toastError-getProjects', 5000);
            return of(DataAccessActions.getProjectsFailure({ error }));
          })
        )
      )
    )
  );

  getUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DataAccessActions.getUsers),
      mergeMap(() =>
        this.dataAccessService.getUsers().pipe(
          map((users) => DataAccessActions.getUsersSuccess({ users })),
          catchError((error) => of(DataAccessActions.getUsersFailure({ error })))
        )
      )
    )
  );

  getTasks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DataAccessActions.getTasks),
      mergeMap(() =>
        this.dataAccessService.getTasks().pipe(
          map((tasks) => DataAccessActions.getTasksSuccess({ tasks })),
          catchError((error) => of(DataAccessActions.getTasksFailure({ error })))
        )
      )
    )
  );

  createProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DataAccessActions.createProject),
      mergeMap((action) =>
        this.dataAccessService.createProject(action.project).pipe(
          map((project) => {
            this.mepToastService.success('Project created successfully');
            return DataAccessActions.createProjectSuccess({ project });
          }),
          catchError((error) => {
            const userMsg = 'Error creating project - ' + formatApiError('createProject', error);
            this.mepToastService.error(userMsg, 'toastError-createProject', 5000);
            return of(DataAccessActions.createProjectFailure({ error }));
          })
        )
      )
    )
  );

  updateProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DataAccessActions.updateProject),
      mergeMap((action) =>
        this.dataAccessService.updateProject(action.id, action.project).pipe(
          map((project) => {
            this.mepToastService.success('Project updated successfully');
            return DataAccessActions.updateProjectSuccess({ project });
          }),
          catchError((error) => {
            const userMsg = 'Error updating project - ' + formatApiError('updateProject', error);
            this.mepToastService.error(userMsg, 'toastError-updateProject', 5000);
            return of(DataAccessActions.updateProjectFailure({ error }));
          })
        )
      )
    )
  );

  deleteProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DataAccessActions.deleteProject),
      mergeMap((action) => {
        const projectClone = { ...action.project };
        return this.dataAccessService.deleteProject(action.project).pipe(
          map((_) => {
            this.mepToastService.success('Project deleted successfully');
            return DataAccessActions.deleteProjectSuccess({ project: projectClone });
          }),
          catchError((error) => {
            const userMsg = 'Error deleting project - ' + formatApiError('deleteProject', error);
            this.mepToastService.error(userMsg, 'toastError-deleteProject', 5000);
            return of(DataAccessActions.deleteProjectFailure({ error }));
          })
        );
      })
    )
  );

  constructor(
    private actions$: Actions,
    private dataAccessService: DataAccessService,
    private mepToastService: MepToastService
  ) {}
}
