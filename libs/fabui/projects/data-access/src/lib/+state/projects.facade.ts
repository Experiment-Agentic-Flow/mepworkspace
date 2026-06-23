import { inject, Injectable } from '@angular/core';
import {
  CreateProjectRequest,
  PaginationMetadata,
  Project,
  SearchProjectsRequest,
  TCProject,
  UpdateProjectRequest,
} from '@hcworkspace/fabui/projects/models';
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as ProjectsActions from './projects.actions';
import { projectsQuery } from './projects.selectors';

@Injectable({ providedIn: 'root' })
export class ProjectsFacade {
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);

  public readonly tcProjects$: Observable<TCProject[]>;

  public readonly projects$: Observable<Project[]>;
  public readonly latestProjectColor$: Observable<string | null>;
  public readonly selectedProject$: Observable<Project | null>;
  public readonly selectedProjectLoading$: Observable<boolean>;
  public readonly totalProjectCount$: Observable<number>;
  public readonly totalAssembliesCount$: Observable<number>;
  public readonly totalActiveProjects$: Observable<number>;
  public readonly totalAvgCompletion$: Observable<number>;
  public readonly pagination$: Observable<PaginationMetadata | null>;
  public readonly loading$: Observable<boolean>;
  public readonly error$: Observable<any>;

  public readonly createProjectSuccess$: Observable<{ project: Project }>;
  public readonly createProjectFailure$: Observable<void>;

  public readonly updateProjectSuccess$: Observable<{ project: Project }>;
  public readonly updateProjectFailure$: Observable<void>;
  public readonly deleteProjectSuccess$: Observable<{ id: string }>;
  public readonly deleteProjectFailure$: Observable<void>;

  constructor() {
    this.tcProjects$ = this.store.pipe(select(projectsQuery.getTCProjects));

    this.projects$ = this.store.pipe(select(projectsQuery.getProjects));
    this.latestProjectColor$ = this.store.pipe(select(projectsQuery.getLatestProjectColor));
    this.selectedProject$ = this.store.pipe(select(projectsQuery.getSelectedProject));
    this.selectedProjectLoading$ = this.store.pipe(select(projectsQuery.getSelectedProjectLoading));
    this.totalProjectCount$ = this.store.pipe(select(projectsQuery.getTotalProjectCount));
    this.totalActiveProjects$ = this.store.pipe(select(projectsQuery.getTotalActiveProjects));
    this.totalAvgCompletion$ = this.store.pipe(select(projectsQuery.getTotalAvgCompletion));
    this.totalAssembliesCount$ = this.store.pipe(select(projectsQuery.getTotalAssembliesCount));
    this.pagination$ = this.store.pipe(select(projectsQuery.getPagination));
    this.loading$ = this.store.pipe(select(projectsQuery.getLoading));
    this.error$ = this.store.pipe(select(projectsQuery.getError));

    this.createProjectSuccess$ = this.actions$.pipe(ofType(ProjectsActions.createProjectSuccess));
    this.createProjectFailure$ = this.actions$.pipe(ofType(ProjectsActions.createProjectFailure));

    this.updateProjectSuccess$ = this.actions$.pipe(ofType(ProjectsActions.updateProjectSuccess));
    this.updateProjectFailure$ = this.actions$.pipe(ofType(ProjectsActions.updateProjectFailure));

    this.deleteProjectSuccess$ = this.actions$.pipe(ofType(ProjectsActions.deleteProjectSuccess));
    this.deleteProjectFailure$ = this.actions$.pipe(ofType(ProjectsActions.deleteProjectFailure));
  }

  public getTCProjects(apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { apiMessagesContext } : {};
    this.store.dispatch(ProjectsActions.getTCProjects(payload));
  }

  public getProjects(request: Partial<SearchProjectsRequest>, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { request, apiMessagesContext } : { request };
    this.store.dispatch(ProjectsActions.getProjects(payload));
  }

  public getLatestProjectColor(apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { apiMessagesContext } : {};
    this.store.dispatch(ProjectsActions.getLatestProjectColor(payload));
  }

  public getProjectById(id: string, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { id, apiMessagesContext } : { id };
    this.store.dispatch(ProjectsActions.getProjectById(payload));
  }

  public createProject(project: CreateProjectRequest, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { project, apiMessagesContext } : { project };
    this.store.dispatch(ProjectsActions.createProject(payload));
  }

  public updateProject(id: string, project: UpdateProjectRequest, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { id, project, apiMessagesContext } : { id, project };
    this.store.dispatch(ProjectsActions.updateProject(payload));
  }

  public deleteProject(id: string, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { id, apiMessagesContext } : { id };
    this.store.dispatch(ProjectsActions.deleteProject(payload));
  }
}
