import { inject, Injectable } from '@angular/core';
import {
  IWorkPackage,
  ICreateWorkPackageRequest,
  IUpdateWorkPackageRequest,
  SearchWorkPackagesRequest,
  WorkPackageCreationDefaults,
  PaginationMetadata,
} from '@hcworkspace/fabui/work-packages/models';
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as WorkPackagesActions from './work-packages.actions';
import { workPackagesQuery } from './work-packages.selectors';

@Injectable({ providedIn: 'root' })
export class WorkPackagesFacade {
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);

  public readonly workPackages$: Observable<IWorkPackage[]>;
  public readonly loading$: Observable<boolean>;
  public readonly error$: Observable<string | null>;
  public readonly createSuccess$: Observable<IWorkPackage | null>;
  public readonly updateSuccess$: Observable<IWorkPackage | null>;
  public readonly deleteSuccess$: Observable<string | null>;
  public readonly pagination$: Observable<PaginationMetadata>;

  public readonly createWorkPackageSuccess$: Observable<{ workPackage: IWorkPackage }>;
  public readonly createWorkPackageFailure$: Observable<void>;
  public readonly updateWorkPackageSuccess$: Observable<{ workPackage: IWorkPackage }>;
  public readonly updateWorkPackageFailure$: Observable<void>;
  public readonly deleteWorkPackageSuccess$: Observable<{ id: string }>;
  public readonly deleteWorkPackageFailure$: Observable<void>;
  public readonly getWorkPackageSuccess$: Observable<{ workPackage: IWorkPackage }>;
  public readonly getWorkPackageFailure$: Observable<void>;
  public readonly getCreationDefaultsSuccess$: Observable<{ defaults: WorkPackageCreationDefaults }>;
  public readonly getCreationDefaultsFailure$: Observable<void>;

  constructor() {
    this.workPackages$ = this.store.pipe(select(workPackagesQuery.getWorkPackages));
    this.loading$ = this.store.pipe(select(workPackagesQuery.getLoading));
    this.error$ = this.store.pipe(select(workPackagesQuery.getError));
    this.createSuccess$ = this.store.pipe(select(workPackagesQuery.getCreateSuccess));
    this.updateSuccess$ = this.store.pipe(select(workPackagesQuery.getUpdateSuccess));
    this.deleteSuccess$ = this.store.pipe(select(workPackagesQuery.getDeleteSuccess));
    this.pagination$ = this.store.pipe(select(workPackagesQuery.getPagination));

    this.createWorkPackageSuccess$ = this.actions$.pipe(ofType(WorkPackagesActions.createWorkPackageSuccess));
    this.createWorkPackageFailure$ = this.actions$.pipe(ofType(WorkPackagesActions.createWorkPackageFailure));
    this.updateWorkPackageSuccess$ = this.actions$.pipe(ofType(WorkPackagesActions.updateWorkPackageSuccess));
    this.updateWorkPackageFailure$ = this.actions$.pipe(ofType(WorkPackagesActions.updateWorkPackageFailure));
    this.deleteWorkPackageSuccess$ = this.actions$.pipe(ofType(WorkPackagesActions.deleteWorkPackageSuccess));
    this.deleteWorkPackageFailure$ = this.actions$.pipe(ofType(WorkPackagesActions.deleteWorkPackageFailure));
    this.getWorkPackageSuccess$ = this.actions$.pipe(ofType(WorkPackagesActions.getWorkPackageSuccess));
    this.getWorkPackageFailure$ = this.actions$.pipe(ofType(WorkPackagesActions.getWorkPackageFailure));
    this.getCreationDefaultsSuccess$ = this.actions$.pipe(ofType(WorkPackagesActions.getCreationDefaultsSuccess));
    this.getCreationDefaultsFailure$ = this.actions$.pipe(ofType(WorkPackagesActions.getCreationDefaultsFailure));
  }

  public getWorkPackagesByProject(
    projectId: string,
    request: SearchWorkPackagesRequest,
    apiMessagesContext?: string
  ): void {
    const payload = apiMessagesContext ? { projectId, request, apiMessagesContext } : { projectId, request };
    this.store.dispatch(WorkPackagesActions.getWorkPackagesByProject(payload));
  }

  public getAllWorkPackages(request: SearchWorkPackagesRequest, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { request, apiMessagesContext } : { request };
    this.store.dispatch(WorkPackagesActions.getAllWorkPackages(payload));
  }

  public getWorkPackage(id: string, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { id, apiMessagesContext } : { id };
    this.store.dispatch(WorkPackagesActions.getWorkPackage(payload));
  }

  public getCreationDefaults(projectId: string, prefix?: string, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { projectId, prefix, apiMessagesContext } : { projectId, prefix };
    this.store.dispatch(WorkPackagesActions.getCreationDefaults(payload));
  }

  public createWorkPackage(request: ICreateWorkPackageRequest, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { request, apiMessagesContext } : { request };
    this.store.dispatch(WorkPackagesActions.createWorkPackage(payload));
  }

  public updateWorkPackage(id: string, request: IUpdateWorkPackageRequest, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { id, request, apiMessagesContext } : { id, request };
    this.store.dispatch(WorkPackagesActions.updateWorkPackage(payload));
  }

  public deleteWorkPackage(id: string, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { id, apiMessagesContext } : { id };
    this.store.dispatch(WorkPackagesActions.deleteWorkPackage(payload));
  }

  public resetMutationState(): void {
    this.store.dispatch(WorkPackagesActions.resetWorkPackageMutationState());
  }

  public selectWorkPackageById(id: string): Observable<IWorkPackage | undefined> {
    return this.store.pipe(select(workPackagesQuery.selectWorkPackageById(id)));
  }

  public selectLastUsedPrefixForProject(projectId: string): Observable<string> {
    return this.store.pipe(select(workPackagesQuery.selectLastUsedPrefixForProject(projectId)));
  }

  public selectTotalWorkPackagesForProject(projectId: string): Observable<number> {
    return this.store.pipe(select(workPackagesQuery.selectTotalWorkPackagesForProject(projectId)));
  }

  public selectCompletedWorkPackagesForProject(projectId: string): Observable<number> {
    return this.store.pipe(select(workPackagesQuery.selectCompletedWorkPackagesForProject(projectId)));
  }

  public selectInProgressWorkPackagesForProject(projectId: string): Observable<number> {
    return this.store.pipe(select(workPackagesQuery.selectInProgressWorkPackagesForProject(projectId)));
  }
}
