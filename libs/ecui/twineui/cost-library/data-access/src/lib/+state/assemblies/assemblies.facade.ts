import { Injectable } from '@angular/core';

import { select, Store, Action } from '@ngrx/store';

import * as fromAssemblies from './assemblies.reducer';
import * as AssembliesSelectors from './assemblies.selectors';
import * as AssembliesActions from './assemblies.actions';
import { AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';

@Injectable()
export class AssembliesFacade {
  loaded$ = this.store.pipe(select(AssembliesSelectors.getAssembliesLoaded));
  allAssemblies$ = this.store.pipe(select(AssembliesSelectors.getAllAssemblies));
  assembliesByLibraryId$ = this.store.pipe(select(AssembliesSelectors.getAssembliesByLibraryId));
  createdAssembly$ = this.store.select(AssembliesSelectors.createdAssembly);
  createAssemblyError$ = this.store.select(AssembliesSelectors.createAssemblyError);
  updatedAssembly$ = this.store.select(AssembliesSelectors.updatedAssembly);
  deletedAssemblyId$ = this.store.select(AssembliesSelectors.getDeletedAssemblyId);
  uploadedImage$ = this.store.select(AssembliesSelectors.uploadedImage);
  deletedImage$ = this.store.select(AssembliesSelectors.deletedImage);
  downloadedImage$ = this.store.select(AssembliesSelectors.downloadedImage);
  error$ = this.store.pipe(select(AssembliesSelectors.getAssembliesError));
  loadAssembliesError$ = this.store.pipe(select(AssembliesSelectors.getLoadAssembliesError));
  uploadedImageError$ = this.store.select(AssembliesSelectors.uploadedImageError);
  updateAssemblyError$ = this.store.select(AssembliesSelectors.updateAssemblyError);
  deleteAssemblyError$ = this.store.select(AssembliesSelectors.deleteAssemblyError);
  deletedImageError$ = this.store.select(AssembliesSelectors.deletedImageError);
  downloadedImageError$ = this.store.select(AssembliesSelectors.downloadedImageError);

  constructor(private store: Store<fromAssemblies.AssembliesPartialState>) {}

  dispatch(action: Action) {
    this.store.dispatch(action);
  }

  loadAllAssemblies() {
    this.dispatch(AssembliesActions.loadAssemblies());
  }

  loadAssembliesByLibraryId(libraryId: string) {
    this.dispatch(AssembliesActions.loadAssembliesByLibraryId({ payload: libraryId }));
  }

  addAssembly(assembly: AssemblyDto) {
    this.dispatch(AssembliesActions.addAssembly({ payload: assembly }));
  }

  updateAssembly(id: string, patch: JsonPatch) {
    this.dispatch(AssembliesActions.updateAssembly({ id, patch }));
  }

  clearAssembly() {
    this.dispatch(AssembliesActions.clearAssembly());
  }

  deleteAssembly(id: string) {
    this.dispatch(AssembliesActions.deleteAssembly({ payload: id }));
  }

  clearDeletedAssembly() {
    this.dispatch(AssembliesActions.clearDeletedAssembly());
  }

  clearAssemblyError() {
    this.dispatch(AssembliesActions.clearAssemblyError());
  }

  uploadImage(formData: FormData) {
    this.dispatch(AssembliesActions.uploadImage({ payload: formData }));
  }

  deleteImage(formData: FormData) {
    this.dispatch(AssembliesActions.deleteImage({ payload: formData }));
  }

  downloadImage(id: string) {
    this.dispatch(AssembliesActions.downloadImage({ payload: id }));
  }
}
