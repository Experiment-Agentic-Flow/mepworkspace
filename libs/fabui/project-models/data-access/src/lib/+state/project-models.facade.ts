import { inject, Injectable } from '@angular/core';
import {
  IIngestModelRequest,
  IIngestModelResponse,
  IModel,
  ISnapshotModelRequest,
  ISnapshotModelResponse,
  PaginationMetadata,
  SearchModelsRequest,
} from '@hcworkspace/fabui/project-models/models';
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as ProjectModelsActions from './project-models.actions';
import { projectModelsQuery } from './project-models.selectors';
import { ModelSyncState } from './project-models.reducer';

@Injectable({ providedIn: 'root' })
export class ProjectModelsFacade {
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);

  public readonly models$: Observable<IModel[]>;
  public readonly loading$: Observable<boolean>;
  public readonly error$: Observable<string | null>;
  public readonly snapshotSuccess$: Observable<boolean>;
  public readonly ingestSuccess$: Observable<boolean>;
  public readonly pagination$: Observable<PaginationMetadata>;
  public readonly modelSyncState$: Observable<ModelSyncState>;
  public readonly modelSyncError$: Observable<string | null>;
  public readonly modelSyncAddedCount$: Observable<number>;
  public readonly modelSyncDeletedCount$: Observable<number>;

  public readonly snapshotModelSuccess$: Observable<{ response: ISnapshotModelResponse }>;
  public readonly snapshotModelFailure$: Observable<void>;
  public readonly ingestModelSuccess$: Observable<{ response: IIngestModelResponse }>;
  public readonly ingestModelFailure$: Observable<void>;
  public readonly modelSyncCompleted$: Observable<{
    projectId: string;
    addedCount: number;
    deletedCount: number;
  }>;
  public readonly modelSyncErrored$: Observable<{ projectId: string; error: string }>;

  constructor() {
    this.models$ = this.store.pipe(select(projectModelsQuery.getModels));
    this.loading$ = this.store.pipe(select(projectModelsQuery.getLoading));
    this.error$ = this.store.pipe(select(projectModelsQuery.getError));
    this.snapshotSuccess$ = this.store.pipe(select(projectModelsQuery.getSnapshotSuccess));
    this.ingestSuccess$ = this.store.pipe(select(projectModelsQuery.getIngestSuccess));
    this.pagination$ = this.store.pipe(select(projectModelsQuery.getPagination));
    this.modelSyncState$ = this.store.pipe(select(projectModelsQuery.getModelSyncState));
    this.modelSyncError$ = this.store.pipe(select(projectModelsQuery.getModelSyncError));
    this.modelSyncAddedCount$ = this.store.pipe(select(projectModelsQuery.getModelSyncAddedCount));
    this.modelSyncDeletedCount$ = this.store.pipe(select(projectModelsQuery.getModelSyncDeletedCount));

    this.snapshotModelSuccess$ = this.actions$.pipe(ofType(ProjectModelsActions.snapshotModelSuccess));
    this.snapshotModelFailure$ = this.actions$.pipe(ofType(ProjectModelsActions.snapshotModelFailure));
    this.ingestModelSuccess$ = this.actions$.pipe(ofType(ProjectModelsActions.ingestModelSuccess));
    this.ingestModelFailure$ = this.actions$.pipe(ofType(ProjectModelsActions.ingestModelFailure));
    this.modelSyncCompleted$ = this.actions$.pipe(ofType(ProjectModelsActions.modelSyncCompleted));
    this.modelSyncErrored$ = this.actions$.pipe(ofType(ProjectModelsActions.modelSyncErrored));
  }

  public searchModels(request: SearchModelsRequest, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { request, apiMessagesContext } : { request };
    this.store.dispatch(ProjectModelsActions.searchModels(payload));
  }

  public searchModelsByProject(projectId: string, request: SearchModelsRequest, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { projectId, request, apiMessagesContext } : { projectId, request };
    this.store.dispatch(ProjectModelsActions.searchModelsByProject(payload));
  }

  public snapshotModel(request: ISnapshotModelRequest, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { request, apiMessagesContext } : { request };
    this.store.dispatch(ProjectModelsActions.snapshotModel(payload));
  }

  public ingestModel(request: IIngestModelRequest, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { request, apiMessagesContext } : { request };
    this.store.dispatch(ProjectModelsActions.ingestModel(payload));
  }

  public resetMutationState(): void {
    this.store.dispatch(ProjectModelsActions.resetProjectModelsMutationState());
  }

  public createModelSyncSignalR(projectId: string): void {
    this.store.dispatch(ProjectModelsActions.createModelSyncSignalR({ projectId }));
  }

  public disconnectModelSyncSignalR(projectId: string): void {
    this.store.dispatch(ProjectModelsActions.disconnectModelSyncSignalR({ projectId }));
  }

  public startModelSync(projectId: string, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { projectId, apiMessagesContext } : { projectId };
    this.store.dispatch(ProjectModelsActions.startModelSync(payload));
  }

  public selectModelById(id: string): Observable<IModel | undefined> {
    return this.store.pipe(select(projectModelsQuery.selectModelById(id)));
  }

  public selectModelsByProject(projectId: string): Observable<IModel[]> {
    return this.store.pipe(select(projectModelsQuery.selectModelsByProject(projectId)));
  }

  public selectIngestedModels(): Observable<IModel[]> {
    return this.store.pipe(select(projectModelsQuery.selectIngestedModels));
  }

  public selectOutdatedModels(): Observable<IModel[]> {
    return this.store.pipe(select(projectModelsQuery.selectOutdatedModels));
  }
}
