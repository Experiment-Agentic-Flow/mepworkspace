import { Injectable } from '@angular/core';
import { Project } from '@hcworkspace/fabui-design/projects/models';
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as ProjectsActions from './projects.actions';
import { projectsQuery } from './projects.selectors';

@Injectable({ providedIn: 'root' })
export class ProjectsFacade {
  public readonly projects$: Observable<Project[]>;
  public readonly totalProjectCount$: Observable<number>;
  public readonly totalActiveProjects$: Observable<number>;
  public readonly totalAvgCompletion$: Observable<number>;
  public readonly loading$: Observable<boolean>;
  public readonly error$: Observable<unknown>;

  public readonly createProjectSuccess$: Observable<ReturnType<typeof ProjectsActions.createProjectSuccess>>;
  public readonly createProjectFailure$: Observable<ReturnType<typeof ProjectsActions.createProjectFailure>>;

  constructor(
    private store: Store,
    private actions$: Actions
  ) {
    this.projects$ = this.store.pipe(select(projectsQuery.getProjects));
    this.totalProjectCount$ = this.store.pipe(select(projectsQuery.getTotalProjectCount));
    this.totalActiveProjects$ = this.store.pipe(select(projectsQuery.getTotalActiveProjects));
    this.totalAvgCompletion$ = this.store.pipe(select(projectsQuery.getTotalAvgCompletion));
    this.loading$ = this.store.pipe(select(projectsQuery.getLoading));
    this.error$ = this.store.pipe(select(projectsQuery.getError));

    this.createProjectSuccess$ = this.actions$.pipe(ofType(ProjectsActions.createProjectSuccess));
    this.createProjectFailure$ = this.actions$.pipe(ofType(ProjectsActions.createProjectFailure));
  }

  public getProjects(page: number = 1, pageSize: number = 100): void {
    this.store.dispatch(ProjectsActions.getProjects({ page, pageSize }));
  }

  public createProject(project: Partial<Project>): void {
    this.store.dispatch(ProjectsActions.createProject({ project }));
  }

  public deleteProject(project: Project): void {
    this.store.dispatch(ProjectsActions.deleteProject({ project }));
  }
}
