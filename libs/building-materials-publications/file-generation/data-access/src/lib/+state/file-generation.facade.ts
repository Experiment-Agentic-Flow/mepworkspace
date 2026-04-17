import { Injectable, inject } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as FileGenerationActions from './file-generation.actions';
import * as FileGenerationSelectors from './file-generation.selectors';

@Injectable()
export class FileGenerationFacade {
  private readonly store = inject(Store);

  loaded$ = this.store.pipe(select(FileGenerationSelectors.selectFileGenerationLoaded));
  allFileGeneration$ = this.store.pipe(select(FileGenerationSelectors.selectAllFileGeneration));
  selectedFileGeneration$ = this.store.pipe(select(FileGenerationSelectors.selectEntity));
  getExports$ = this.store.pipe(select(FileGenerationSelectors.selectExports));
  publicationTypes$ = this.store.pipe(select(FileGenerationSelectors.selectPublicationTypes));
  manufacturers$ = this.store.pipe(select(FileGenerationSelectors.selectManufacturers));
  formats$ = this.store.pipe(select(FileGenerationSelectors.selectFormats));
  fieldSets$ = this.store.pipe(select(FileGenerationSelectors.selectFieldSets));

  init() {
    this.store.dispatch(FileGenerationActions.fileGenerationInit());
  }

  getExports(): void {
    this.store.dispatch(FileGenerationActions.loadExports());
  }

  getPublicationTypes(): void {
    this.store.dispatch(FileGenerationActions.loadPublicationTypes());
  }

  getManufacturers(publicationKey: number): void {
    this.store.dispatch(FileGenerationActions.loadManufacturers({ publicationKey }));
  }

  getFormats(): void {
    this.store.dispatch(FileGenerationActions.loadFormats());
  }

  getFieldSets(): void {
    this.store.dispatch(FileGenerationActions.loadFieldSets());
  }
}
