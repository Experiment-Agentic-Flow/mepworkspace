// *** IMPORTANT ***
// shared/data-access is currently only used by the Sandbox projects-demo component.
// The facade properties & methods will be dropped in the future.

import { Injectable, signal } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Project } from '../models/project.model';
import { Task } from '../models/task.model';
import { User } from '../models/user.model';
import * as DataAccessActions from './actions';
import { fabQuery } from './selectors';

@Injectable({ providedIn: 'root' })
export class DataAccessFacade {
  public readonly sampleStrings$: Observable<string[]>;
  public readonly projects$: Observable<Project[]>;
  public readonly totalProjectCount$: Observable<number>;
  public readonly totalActiveProjects$: Observable<number>;
  public readonly totalAvgCompletion$: Observable<number>;
  public readonly users$: Observable<User[]>;
  public readonly tasks$: Observable<Task[]>;
  public readonly loading$: Observable<boolean>;
  public readonly error$: Observable<any>;

  public readonly createProjectSuccess$: Observable<{ project: Project }>;
  public readonly createProjectFailure$: Observable<void>;

  // Sandbox & Mock Data mode flags
  public readonly sandboxMode = signal<boolean>(false);
  public readonly mockDataMode = signal<boolean>(false);

  constructor(
    private store: Store,
    private actions$: Actions
  ) {
    this.sampleStrings$ = this.store.pipe(select(fabQuery.getSampleStrings));
    this.projects$ = this.store.pipe(select(fabQuery.getProjects));
    this.totalProjectCount$ = this.store.pipe(select(fabQuery.getTotalProjectCount));
    this.totalActiveProjects$ = this.store.pipe(select(fabQuery.getTotalActiveProjects));
    this.totalAvgCompletion$ = this.store.pipe(select(fabQuery.getTotalAvgCompletion));
    this.users$ = this.store.pipe(select(fabQuery.getUsers));
    this.tasks$ = this.store.pipe(select(fabQuery.getTasks));
    this.loading$ = this.store.pipe(select(fabQuery.getLoading));
    this.error$ = this.store.pipe(select(fabQuery.getError));

    this.createProjectSuccess$ = this.actions$.pipe(ofType(DataAccessActions.createProjectSuccess));
    this.createProjectFailure$ = this.actions$.pipe(ofType(DataAccessActions.createProjectFailure));
  }

  public getSampleStrings(): void {
    this.store.dispatch(DataAccessActions.getSampleStrings());
  }

  public getProjects(page: number = 1, pageSize: number = 100): void {
    this.store.dispatch(DataAccessActions.getProjects({ page, pageSize }));
  }

  public getUsers(): void {
    this.store.dispatch(DataAccessActions.getUsers());
  }

  public getTasks(): void {
    this.store.dispatch(DataAccessActions.getTasks());
  }

  public createProject(project: Partial<Project>): void {
    this.store.dispatch(DataAccessActions.createProject({ project }));
  }

  public deleteProject(project: Project): void {
    this.store.dispatch(DataAccessActions.deleteProject({ project }));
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
