import { Injectable } from '@angular/core';
import { ProjectsService } from '@hcworkspace/fabui/projects/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';
import * as ProjectsActions from './projects.actions';

@Injectable()
export class ProjectsEffects {
  getProjects$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.getProjects),
      mergeMap((action) =>
        this.projectsService.getProjects(action.page, action.pageSize).pipe(
          map((response) => {
            return ProjectsActions.getProjectsSuccess({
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
            return of(ProjectsActions.getProjectsFailure({ error }));
          })
        )
      )
    )
  );

  createProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.createProject),
      mergeMap((action) =>
        this.projectsService.createProject(action.project).pipe(
          map((project) => {
            this.mepToastService.success(this.translocoService.translate('projects-data-access.success.projectCreated'));
            return ProjectsActions.createProjectSuccess({ project });
          }),
          catchError((error) => {
            // Note: API errors now handled by ErrorHandlingInterceptorService
            // const userMsg = 'Error creating project - ' + error.error?.title;
            // this.mepToastService.error(userMsg, 'toastError-createProject', 5000);
            return of(ProjectsActions.createProjectFailure({ error }));
          })
        )
      )
    )
  );

  deleteProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.deleteProject),
      mergeMap((action) => {
        const projectClone = { ...action.project };
        return this.projectsService.deleteProject(action.project).pipe(
          map((_) => {
            this.mepToastService.success(this.translocoService.translate('projects-data-access.success.projectDeleted'));
            return ProjectsActions.deleteProjectSuccess({ project: projectClone });
          }),
          catchError((error) => {
            // Note: API errors now handled by ErrorHandlingInterceptorService
            // const userMsg = 'Error deleting project - ' + error.error?.title;
            // this.mepToastService.error(userMsg, 'toastError-deleteProject', 5000);
            return of(ProjectsActions.deleteProjectFailure({ error }));
          })
        );
      })
    )
  );

  constructor(
    private actions$: Actions,
    private projectsService: ProjectsService,
    private mepToastService: MepToastService,
    private translocoService: TranslocoService
  ) {}
}
