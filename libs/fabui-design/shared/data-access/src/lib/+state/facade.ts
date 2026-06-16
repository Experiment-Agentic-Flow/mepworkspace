import { KeyValue } from '@angular/common';
import { Injectable, signal } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { PaginationMetadata, STORAGE_KEYS } from '@hcworkspace/fabui-design/shared/util';
import { Project } from '../models/project.model';
import { Task } from '../models/task.model';
import { User } from '../models/user.model';
import { ProjectAggregateStats } from './service';
import * as DataAccessActions from './actions';
import { fabQuery } from './selectors';

@Injectable({ providedIn: 'root' })
export class DataAccessFacade {
  public readonly picklistsRead = signal<boolean>(false);
  public readonly locationRegionPicklist$: Observable<KeyValue<string, string>[]>;
  public readonly projectTypePicklist$: Observable<KeyValue<string, string>[]>;
  public readonly projectSortPicklist$: Observable<KeyValue<string, string>[]>;
  public readonly buildingTypePicklist$: Observable<KeyValue<string, string>[]>;
  public readonly materialOptionPicklist$: Observable<KeyValue<string, string>[]>;
  public readonly materialTypePicklist$: Observable<KeyValue<string, string>[]>;
  public readonly countryPicklist$: Observable<KeyValue<string, string>[]>;
  public readonly contractTypePicklist$: Observable<KeyValue<string, string>[]>;

  // *** IMPORTANT ***
  // The following are currently only used by the Sandbox projects component and will be dropped in the future...
  public readonly sampleStrings$: Observable<string[]>;
  public readonly projects$: Observable<Project[]>;
  public readonly pagination$: Observable<PaginationMetadata | null>;
  public readonly stats$: Observable<ProjectAggregateStats | null>;
  public readonly users$: Observable<User[]>;
  public readonly tasks$: Observable<Task[]>;
  public readonly loading$: Observable<boolean>;
  public readonly error$: Observable<any>;

  public readonly createProjectSuccess$: Observable<{ project: Project }>;
  public readonly createProjectFailure$: Observable<void>;

  public readonly updateProjectSuccess$: Observable<{ project: Project }>;
  public readonly updateProjectFailure$: Observable<void>;

  public readonly sandboxMode = signal<boolean>(false);
  public readonly mockDataMode = signal<boolean>(this.loadMockDataMode());
  public readonly extraMockProjectsMode = signal<boolean>(this.loadExtraMockProjectsMode());

  constructor(
    private store: Store,
    private actions$: Actions
  ) {
    this.locationRegionPicklist$ = this.store.pipe(select(fabQuery.getLocationRegionPicklist));
    this.projectTypePicklist$ = this.store.pipe(select(fabQuery.getProjectTypePicklist));
    this.projectSortPicklist$ = this.store.pipe(select(fabQuery.getProjectSortPicklist));
    this.buildingTypePicklist$ = this.store.pipe(select(fabQuery.getBuildingTypePicklist));
    this.materialOptionPicklist$ = this.store.pipe(select(fabQuery.getMaterialOptionPicklist));
    this.materialTypePicklist$ = this.store.pipe(select(fabQuery.getMaterialTypePicklist));
    this.countryPicklist$ = this.store.pipe(select(fabQuery.getCountryPicklist));
    this.contractTypePicklist$ = this.store.pipe(select(fabQuery.getContractTypePicklist));

    // *** IMPORTANT ***
    // The following are currently only used by the Sandbox projects component and will be dropped in the future...
    this.sampleStrings$ = this.store.pipe(select(fabQuery.getSampleStrings));
    this.projects$ = this.store.pipe(select(fabQuery.getProjects));
    this.pagination$ = this.store.pipe(select(fabQuery.getPagination));
    this.stats$ = this.store.pipe(select(fabQuery.getStats));
    this.users$ = this.store.pipe(select(fabQuery.getUsers));
    this.tasks$ = this.store.pipe(select(fabQuery.getTasks));
    this.loading$ = this.store.pipe(select(fabQuery.getLoading));
    this.error$ = this.store.pipe(select(fabQuery.getError));

    this.createProjectSuccess$ = this.actions$.pipe(ofType(DataAccessActions.createProjectSuccess));
    this.createProjectFailure$ = this.actions$.pipe(ofType(DataAccessActions.createProjectFailure));

    this.updateProjectSuccess$ = this.actions$.pipe(ofType(DataAccessActions.updateProjectSuccess));
    this.updateProjectFailure$ = this.actions$.pipe(ofType(DataAccessActions.updateProjectFailure));
  }

  // Load mock data mode from localStorage
  private loadMockDataMode(): boolean {
    const saved = localStorage.getItem(STORAGE_KEYS.mockDataMode);
    return saved !== null ? saved === 'true' : true; // Default to true (mock mode)
  }

  private loadExtraMockProjectsMode(): boolean {
    const saved = localStorage.getItem(STORAGE_KEYS.extraMockProjects);
    return saved === 'true'; // Default to false (extra projects hidden)
  }

  public getPicklists(listNames: string[]): void {
    this.picklistsRead.set(true);
    this.store.dispatch(DataAccessActions.getPicklists({ listNames }));
  }

  // *** IMPORTANT ***
  // The following are currently only used by the Sandbox projects component and will be dropped in the future...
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

  public updateProject(id: string, project: Partial<Project>): void {
    this.store.dispatch(DataAccessActions.updateProject({ id, project }));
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
    localStorage.setItem(STORAGE_KEYS.mockDataMode, String(enabled));
  }

  public setExtraMockProjectsMode(enabled: boolean): void {
    this.extraMockProjectsMode.set(enabled);
    localStorage.setItem(STORAGE_KEYS.extraMockProjects, String(enabled));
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
