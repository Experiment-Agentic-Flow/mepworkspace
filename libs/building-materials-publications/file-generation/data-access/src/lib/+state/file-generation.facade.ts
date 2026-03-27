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
  publicationTypes$ = this.store.pipe(select(FileGenerationSelectors.selectPublicationTypes));
  manufacturers$ = this.store.pipe(select(FileGenerationSelectors.selectManufacturers));

  init() {
    this.store.dispatch(FileGenerationActions.fileGenerationInit());
  }

  getPublicationTypes(): void {
    this.store.dispatch(FileGenerationActions.loadPublicationTypes());
  }

  getManufacturers(): void {
    this.store.dispatch(FileGenerationActions.loadManufacturers());
  }
}
