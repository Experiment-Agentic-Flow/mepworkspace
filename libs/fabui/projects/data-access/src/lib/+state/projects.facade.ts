import { Injectable, signal } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Project } from '../models/project.model';
import { Task } from '../models/task.model';
import { User } from '../models/user.model';
import * as ProjectsActions from './actions';
import { projectsQuery } from './selectors';

@Injectable({ providedIn: 'root' })
export class ProjectsFacade {
  public readonly sampleStrings$: Observable<string[]>;
  public readonly projects$: Observable<Project[]>;
  public readonly totalProjectCount$: Observable<number>;
  public readonly totalActiveProjects$: Observable<number>;
  public readonly totalAvgCompletion$: Observable<number>;
  public readonly users$: Observable<User[]>;
  public readonly tasks$: Observable<Task[]>;
  public readonly loading$: Observable<boolean>;
  public readonly error$: Observable<any>;

  public readonly createProjectSuccess$: Observable<void>;
  public readonly createProjectFailure$: Observable<void>;

  // Sandbox & Mock Data mode flags
  public readonly sandboxMode = signal<boolean>(false);
  public readonly mockDataMode = signal<boolean>(false);

  constructor(
    private store: Store,
    private actions$: Actions
  ) {
    this.sampleStrings$ = this.store.pipe(select(projectsQuery.getSampleStrings));
    this.projects$ = this.store.pipe(select(projectsQuery.getProjects));
    this.totalProjectCount$ = this.store.pipe(select(projectsQuery.getTotalProjectCount));
    this.totalActiveProjects$ = this.store.pipe(select(projectsQuery.getTotalActiveProjects));
    this.totalAvgCompletion$ = this.store.pipe(select(projectsQuery.getTotalAvgCompletion));
    this.users$ = this.store.pipe(select(projectsQuery.getUsers));
    this.tasks$ = this.store.pipe(select(projectsQuery.getTasks));
    this.loading$ = this.store.pipe(select(projectsQuery.getLoading));
    this.error$ = this.store.pipe(select(projectsQuery.getError));

    this.createProjectSuccess$ = this.actions$.pipe(ofType(ProjectsActions.createProjectSuccess));
    this.createProjectFailure$ = this.actions$.pipe(ofType(ProjectsActions.createProjectFailure));
  }

  public getSampleStrings(): void {
    this.store.dispatch(ProjectsActions.getSampleStrings());
  }

  public getProjects(page: number = 1, pageSize: number = 100): void {
    this.store.dispatch(ProjectsActions.getProjects({ page, pageSize }));
  }

  public getUsers(): void {
    this.store.dispatch(ProjectsActions.getUsers());
  }

  public getTasks(): void {
    this.store.dispatch(ProjectsActions.getTasks());
  }

  public createProject(project: Partial<Project>): void {
    this.store.dispatch(ProjectsActions.createProject({ project }));
  }

  public deleteProject(project: Project): void {
    this.store.dispatch(ProjectsActions.deleteProject({ project }));
  }

  // Enable sandbox mode
  public setSandboxMode(enabled: boolean): void {
    this.sandboxMode.set(enabled);
  }

  // Enable mock data mode
  public setMockDataMode(enabled: boolean): void {
    this.mockDataMode.set(enabled);
  }

  // Reset sandbox mode
  public resetSandboxMode(): void {
    this.sandboxMode.set(false);
  }

  // Enable mock data mode
  public resetMockDataMode(): void {
    this.mockDataMode.set(false);
  }
}
