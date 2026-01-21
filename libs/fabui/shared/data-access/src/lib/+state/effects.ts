import { Injectable, inject } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';
import * as DataAccessActions from './actions';
import { DataAccessService } from './service';

@Injectable()
export class DataAccessEffects {
  getPicklists$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DataAccessActions.getPicklists),
      mergeMap((action) =>
        this.dataAccessService.getPicklists(action.listNames).pipe(
          map((lists) => DataAccessActions.getPicklistsSuccess({ lists })),
          catchError((error) => {
            // Note: API errors now handled by ErrorHandlingInterceptorService
            // this.mepToastService.error('Error retrieving picklists', 'toastError-getPicklists', 5000);
            return of(DataAccessActions.getPicklistsFailure({ error }));
          })
        )
      )
    )
  );

  // *** IMPORTANT ***
  // The following are currently only used by the Sandbox projects-demo componentand and will be dropped in the future...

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
              projects: response.projects,
              totalCount: response.totalCount,
              totalActiveProjects: response.stats.totalActiveProjects,
              totalAvgCompletion: response.stats.totalAvgCompletion,
              append: (action.page || 1) > 1, // Append if not first page
            });
          }),
          catchError((error) => {
            // Note: API errors now handled by ErrorHandlingInterceptorService
            // const userMsg = 'Error retrieving projects - ' + error.error?.title;
            // this.mepToastService.error(userMsg, 'toastError-getProjects', 5000);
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
            this.mepToastService.success(this.translocoService.translate('sharedComponentsDataAccess.success.projectCreated'));
            return DataAccessActions.createProjectSuccess({ project });
          }),
          catchError((error) => {
            // Note: API errors now handled by ErrorHandlingInterceptorService
            // const userMsg = 'Error creating project - ' + error.error?.title;
            // this.mepToastService.error(userMsg, 'toastError-createProject', 5000);
            return of(DataAccessActions.createProjectFailure({ error }));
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
            this.mepToastService.success(this.translocoService.translate('sharedComponentsDataAccess.success.projectDeleted'));
            return DataAccessActions.deleteProjectSuccess({ project: projectClone });
          }),
          catchError((error) => {
            // Note: API errors now handled by ErrorHandlingInterceptorService
            // const userMsg = 'Error deleting project - ' + error.error?.title;
            // this.mepToastService.error(userMsg, 'toastError-deleteProject', 5000);
            return of(DataAccessActions.deleteProjectFailure({ error }));
          })
        );
      })
    )
  );

  constructor(
    private actions$: Actions,
    private dataAccessService: DataAccessService,
    private mepToastService: MepToastService,
    private translocoService: TranslocoService
  ) {}
}
