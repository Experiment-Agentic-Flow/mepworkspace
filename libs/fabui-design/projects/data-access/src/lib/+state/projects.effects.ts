import { Injectable } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';
import * as ProjectsActions from './projects.actions';
import { ProjectsService } from '../services/projects.service';

@Injectable()
export class ProjectsEffects {
  getProjects$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.getProjects),
      mergeMap((action) =>
        this.projectsService.getProjects(action.page, action.pageSize).pipe(
          map((response) => {
            return ProjectsActions.getProjectsSuccess({
              response,
              append: (action.page || 1) > 1,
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

  updateProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.updateProject),
      mergeMap((action) =>
        this.projectsService.updateProject(action.id, action.project).pipe(
          map((project) => {
            this.mepToastService.success('Project updated successfully');
            return ProjectsActions.updateProjectSuccess({ project });
          }),
          catchError((error) => {
            const userMsg = 'Error updating project - ' + error.error?.title;
            this.mepToastService.error(userMsg, 'toastError-updateProject', 5000);
            return of(ProjectsActions.updateProjectFailure({ error }));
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
