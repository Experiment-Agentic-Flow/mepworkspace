import { Injectable, signal } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Project } from '../models/project.model';
import { User } from '../models/user.model';
import { Task } from '../models/task.model';
import * as DataAccessActions from './actions';
import { sampleQuery } from './selectors';

@Injectable({ providedIn: 'root' })
export class DataAccessFacade {
  public readonly sampleStrings$: Observable<string[]>;
  public readonly projects$: Observable<Project[]>;
  public readonly users$: Observable<User[]>;
  public readonly tasks$: Observable<Task[]>;
  public readonly loading$: Observable<boolean>;
  public readonly error$: Observable<any>;

  // Sandbox & Mock Data mode flags
  public readonly sandboxMode = signal<boolean>(false);
  public readonly mockDataMode = signal<boolean>(false);

  constructor(private store: Store) {
    this.sampleStrings$ = this.store.pipe(select(sampleQuery.getSampleStrings));
    this.projects$ = this.store.pipe(select(sampleQuery.getProjects));
    this.users$ = this.store.pipe(select(sampleQuery.getUsers));
    this.tasks$ = this.store.pipe(select(sampleQuery.getTasks));
    this.loading$ = this.store.pipe(select(sampleQuery.getLoading));
    this.error$ = this.store.pipe(select(sampleQuery.getError));
  }

  public getSampleStrings(): void {
    this.store.dispatch(DataAccessActions.getSampleStrings());
  }

  public getProjects(force = false): void {
    this.store.dispatch(DataAccessActions.getProjects());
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
