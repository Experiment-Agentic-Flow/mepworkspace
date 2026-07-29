import { inject, Injectable } from '@angular/core';
import {
  IAssembly,
  IAssemblyCreationDefaults,
  ICreateAssemblyRequest,
  IPatchAssemblyRequest,
  ISearchAssembliesRequest,
  PaginationMetadata,
} from '@hcworkspace/fabui/assemblies/models';
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as AssembliesActions from './assemblies.actions';
import { assembliesQuery } from './assemblies.selectors';

@Injectable({ providedIn: 'root' })
export class AssembliesFacade {
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);

  public readonly assemblies$: Observable<IAssembly[]>;
  public readonly loading$: Observable<boolean>;
  public readonly error$: Observable<string | null>;
  public readonly selectedPartIds$: Observable<string[]>;
  public readonly selectedPartCount$: Observable<number>;
  public readonly hasSelectedParts$: Observable<boolean>;
  public readonly isCreationMode$: Observable<boolean>;
  public readonly isEditMode$: Observable<boolean>;
  public readonly editingAssemblyId$: Observable<string | null>;
  public readonly createSuccess$: Observable<IAssembly | null>;
  public readonly updateSuccess$: Observable<IAssembly | null>;
  public readonly deleteSuccess$: Observable<string | null>;
  public readonly creationDefaults$: Observable<IAssemblyCreationDefaults | null>;
  public readonly creationDefaultsLoading$: Observable<boolean>;
  public readonly pagination$: Observable<PaginationMetadata>;
  public readonly searchTerm$: Observable<string>;
  public readonly activeAssemblyId$: Observable<string | null>;
  public readonly activeAssembly$: Observable<IAssembly | undefined>;
  public readonly showBoundingBox$: Observable<boolean>;
  public readonly colorizeEnabled$: Observable<boolean>;
  public readonly tagsEnabled$: Observable<boolean>;
  public readonly selectionMode$: Observable<'assemblies' | 'parts'>;

  public readonly createAssemblySuccess$: Observable<{ assembly: IAssembly }>;
  public readonly createAssemblyFailure$: Observable<{ error: string }>;
  public readonly updateAssemblySuccess$: Observable<{ assembly: IAssembly }>;
  public readonly updateAssemblyFailure$: Observable<void>;
  public readonly deleteAssemblySuccess$: Observable<{ id: string }>;
  public readonly deleteAssemblyFailure$: Observable<void>;
  public readonly getAssemblySuccess$: Observable<{ assembly: IAssembly }>;
  public readonly getAssemblyFailure$: Observable<void>;
  public readonly getCreationDefaultsSuccess$: Observable<{ defaults: IAssemblyCreationDefaults }>;
  public readonly getCreationDefaultsFailure$: Observable<void>;

  constructor() {
    this.assemblies$ = this.store.pipe(select(assembliesQuery.getAssemblies));
    this.loading$ = this.store.pipe(select(assembliesQuery.getLoading));
    this.error$ = this.store.pipe(select(assembliesQuery.getError));
    this.selectedPartIds$ = this.store.pipe(select(assembliesQuery.getSelectedPartIds));
    this.selectedPartCount$ = this.store.pipe(select(assembliesQuery.getSelectedPartCount));
    this.hasSelectedParts$ = this.store.pipe(select(assembliesQuery.getHasSelectedParts));
    this.isCreationMode$ = this.store.pipe(select(assembliesQuery.getIsCreationMode));
    this.isEditMode$ = this.store.pipe(select(assembliesQuery.getIsEditMode));
    this.editingAssemblyId$ = this.store.pipe(select(assembliesQuery.getEditingAssemblyId));
    this.createSuccess$ = this.store.pipe(select(assembliesQuery.getCreateSuccess));
    this.updateSuccess$ = this.store.pipe(select(assembliesQuery.getUpdateSuccess));
    this.deleteSuccess$ = this.store.pipe(select(assembliesQuery.getDeleteSuccess));
    this.creationDefaults$ = this.store.pipe(select(assembliesQuery.getCreationDefaults));
    this.creationDefaultsLoading$ = this.store.pipe(select(assembliesQuery.getCreationDefaultsLoading));
    this.pagination$ = this.store.pipe(select(assembliesQuery.getPagination));
    this.searchTerm$ = this.store.pipe(select(assembliesQuery.getSearchTerm));
    this.activeAssemblyId$ = this.store.pipe(select(assembliesQuery.getActiveAssemblyId));
    this.activeAssembly$ = this.store.pipe(select(assembliesQuery.getActiveAssembly));
    this.showBoundingBox$ = this.store.pipe(select(assembliesQuery.getShowBoundingBox));
    this.colorizeEnabled$ = this.store.pipe(select(assembliesQuery.getColorizeEnabled));
    this.tagsEnabled$ = this.store.pipe(select(assembliesQuery.getTagsEnabled));
    this.selectionMode$ = this.store.pipe(select(assembliesQuery.getSelectionMode));

    this.createAssemblySuccess$ = this.actions$.pipe(ofType(AssembliesActions.createAssemblySuccess));
    this.createAssemblyFailure$ = this.actions$.pipe(ofType(AssembliesActions.createAssemblyFailure));
    this.updateAssemblySuccess$ = this.actions$.pipe(ofType(AssembliesActions.updateAssemblySuccess));
    this.updateAssemblyFailure$ = this.actions$.pipe(ofType(AssembliesActions.updateAssemblyFailure));
    this.deleteAssemblySuccess$ = this.actions$.pipe(ofType(AssembliesActions.deleteAssemblySuccess));
    this.deleteAssemblyFailure$ = this.actions$.pipe(ofType(AssembliesActions.deleteAssemblyFailure));
    this.getAssemblySuccess$ = this.actions$.pipe(ofType(AssembliesActions.getAssemblySuccess));
    this.getAssemblyFailure$ = this.actions$.pipe(ofType(AssembliesActions.getAssemblyFailure));
    this.getCreationDefaultsSuccess$ = this.actions$.pipe(ofType(AssembliesActions.getCreationDefaultsSuccess));
    this.getCreationDefaultsFailure$ = this.actions$.pipe(ofType(AssembliesActions.getCreationDefaultsFailure));
  }

  public loadAssemblies(request: ISearchAssembliesRequest, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { request, apiMessagesContext } : { request };
    this.store.dispatch(AssembliesActions.loadAssemblies(payload));
  }

  public getAssembly(id: string, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { id, apiMessagesContext } : { id };
    this.store.dispatch(AssembliesActions.getAssembly(payload));
  }

  public getCreationDefaults(projectId: string, prefix?: string, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { projectId, prefix, apiMessagesContext } : { projectId, prefix };
    this.store.dispatch(AssembliesActions.getCreationDefaults(payload));
  }

  public createAssembly(request: ICreateAssemblyRequest, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { request, apiMessagesContext } : { request };
    this.store.dispatch(AssembliesActions.createAssembly(payload));
  }

  public updateAssembly(id: string, request: IPatchAssemblyRequest, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { id, request, apiMessagesContext } : { id, request };
    this.store.dispatch(AssembliesActions.updateAssembly(payload));
  }

  public deleteAssembly(id: string, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { id, apiMessagesContext } : { id };
    this.store.dispatch(AssembliesActions.deleteAssembly(payload));
  }

  public enterCreationMode(): void {
    this.store.dispatch(AssembliesActions.enterCreationMode());
  }

  public exitCreationMode(): void {
    this.store.dispatch(AssembliesActions.exitCreationMode());
  }

  public enterEditMode(assemblyId: string): void {
    this.store.dispatch(AssembliesActions.enterEditMode({ assemblyId }));
  }

  public exitEditMode(): void {
    this.store.dispatch(AssembliesActions.exitEditMode());
  }

  public setSelectedParts(partIds: string[]): void {
    this.store.dispatch(AssembliesActions.setSelectedParts({ partIds }));
  }

  public addToSelection(partId: string): void {
    this.store.dispatch(AssembliesActions.addToSelection({ partId }));
  }

  public removeFromSelection(partId: string): void {
    this.store.dispatch(AssembliesActions.removeFromSelection({ partId }));
  }

  public clearSelection(): void {
    this.store.dispatch(AssembliesActions.clearSelection());
  }

  public setActiveAssembly(assemblyId: string | null): void {
    this.store.dispatch(AssembliesActions.setActiveAssembly({ assemblyId }));
  }

  public toggleBoundingBox(): void {
    this.store.dispatch(AssembliesActions.toggleBoundingBox());
  }

  public setColorizeEnabled(enabled: boolean): void {
    this.store.dispatch(AssembliesActions.setColorizeEnabled({ enabled }));
  }

  public setTagsEnabled(enabled: boolean): void {
    this.store.dispatch(AssembliesActions.setTagsEnabled({ enabled }));
  }

  public setSelectionMode(mode: 'assemblies' | 'parts'): void {
    this.store.dispatch(AssembliesActions.setSelectionMode({ mode }));
  }

  public resetState(): void {
    this.store.dispatch(AssembliesActions.resetAssemblyMutationState());
  }

  public setSearchTerm(searchTerm: string): void {
    this.store.dispatch(AssembliesActions.setSearchTerm({ searchTerm }));
  }

  public selectAssemblyById(id: string): Observable<IAssembly | undefined> {
    return this.store.pipe(select(assembliesQuery.selectAssemblyById(id)));
  }

  public selectEditingAssembly(): Observable<IAssembly | undefined> {
    return this.store.pipe(select(assembliesQuery.selectEditingAssembly));
  }
}
