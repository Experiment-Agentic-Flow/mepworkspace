import { Injectable, inject } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as FileProcessingActions from './file-processing.actions';
import * as FileProcessingFeature from './file-processing.reducer';
import * as FileProcessingSelectors from './file-processing.selectors';

@Injectable()
export class FileProcessingFacade {
  private readonly store = inject(Store);

  loaded$ = this.store.pipe(select(FileProcessingSelectors.selectFileProcessingLoaded));
  allFileProcessing$ = this.store.pipe(select(FileProcessingSelectors.selectAllFileProcessing));
  selectedFileProcessing$ = this.store.pipe(select(FileProcessingSelectors.selectEntity));

  init() {
    this.store.dispatch(FileProcessingActions.fileProcessingInit());
  }
}
