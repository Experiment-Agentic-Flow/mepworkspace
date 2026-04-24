import { Injectable } from '@angular/core';
import { Project, ProjectAggregateStats } from '@hcworkspace/fabui-design/projects/models';
import { PaginationMetadata } from '@hcworkspace/fabui-design/shared/util';
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as ProjectsActions from './projects.actions';
import { projectsQuery } from './projects.selectors';

@Injectable({ providedIn: 'root' })
export class ProjectsFacade {
  public readonly projects$: Observable<Project[]>;
  public readonly pagination$: Observable<PaginationMetadata | null>;
  public readonly stats$: Observable<ProjectAggregateStats | null>;
  public readonly loading$: Observable<boolean>;
  public readonly error$: Observable<unknown>;

  public readonly createProjectSuccess$: Observable<ReturnType<typeof ProjectsActions.createProjectSuccess>>;
  public readonly createProjectFailure$: Observable<ReturnType<typeof ProjectsActions.createProjectFailure>>;

  public readonly updateProjectSuccess$: Observable<ReturnType<typeof ProjectsActions.updateProjectSuccess>>;
  public readonly updateProjectFailure$: Observable<ReturnType<typeof ProjectsActions.updateProjectFailure>>;

  constructor(
    private store: Store,
    private actions$: Actions
  ) {
    this.projects$ = this.store.pipe(select(projectsQuery.getProjects));
    this.pagination$ = this.store.pipe(select(projectsQuery.getPagination));
    this.stats$ = this.store.pipe(select(projectsQuery.getStats));
    this.loading$ = this.store.pipe(select(projectsQuery.getLoading));
    this.error$ = this.store.pipe(select(projectsQuery.getError));

    this.createProjectSuccess$ = this.actions$.pipe(ofType(ProjectsActions.createProjectSuccess));
    this.createProjectFailure$ = this.actions$.pipe(ofType(ProjectsActions.createProjectFailure));

    this.updateProjectSuccess$ = this.actions$.pipe(ofType(ProjectsActions.updateProjectSuccess));
    this.updateProjectFailure$ = this.actions$.pipe(ofType(ProjectsActions.updateProjectFailure));
  }

  public getProjects(page: number = 1, pageSize: number = 100): void {
    this.store.dispatch(ProjectsActions.getProjects({ page, pageSize }));
  }

  public createProject(project: Partial<Project>): void {
    this.store.dispatch(ProjectsActions.createProject({ project }));
  }

  public updateProject(id: string, project: Partial<Project>): void {
    this.store.dispatch(ProjectsActions.updateProject({ id, project }));
  }

  public deleteProject(project: Project): void {
    this.store.dispatch(ProjectsActions.deleteProject({ project }));
  }
}
