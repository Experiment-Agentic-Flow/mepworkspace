import { Injectable } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';
import * as ProjectsActions from './actions';
import { ProjectsService } from '../services/projects.services';

@Injectable()
export class ProjectsEffects {
  getSampleStrings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.getSampleStrings),
      mergeMap(() =>
        this.projectsService.getSampleStrings().pipe(
          map((strings: string[]) => ProjectsActions.getSampleStringsSuccess({ strings })),
          catchError((error) => of(ProjectsActions.getSampleStringsFailure({ error })))
        )
      )
    )
  );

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
            const userMsg = 'Error retrieving projects - ' + error.error?.title;
            this.mepToastService.error(userMsg, 'toastError-getProjects', 5000);
            return of(ProjectsActions.getProjectsFailure({ error }));
          })
        )
      )
    )
  );

  getUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.getUsers),
      mergeMap(() =>
        this.projectsService.getUsers().pipe(
          map((users) => ProjectsActions.getUsersSuccess({ users })),
          catchError((error) => of(ProjectsActions.getUsersFailure({ error })))
        )
      )
    )
  );

  getTasks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.getTasks),
      mergeMap(() =>
        this.projectsService.getTasks().pipe(
          map((tasks) => ProjectsActions.getTasksSuccess({ tasks })),
          catchError((error) => of(ProjectsActions.getTasksFailure({ error })))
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
            this.mepToastService.success('Project created successfully');
            return ProjectsActions.createProjectSuccess({ project });
          }),
          catchError((error) => {
            const userMsg = 'Error creating project - ' + error.error?.title;
            this.mepToastService.error(userMsg, 'toastError-createProject', 5000);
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
            this.mepToastService.success('Project deleted successfully');
            return ProjectsActions.deleteProjectSuccess({ project: projectClone });
          }),
          catchError((error) => {
            const userMsg = 'Error deleting project - ' + error.error?.title;
            this.mepToastService.error(userMsg, 'toastError-deleteProject', 5000);
            return of(ProjectsActions.deleteProjectFailure({ error }));
          })
        );
      })
    )
  );

  constructor(
    private actions$: Actions,
    private projectsService: ProjectsService,
    private mepToastService: MepToastService
  ) {}
}
