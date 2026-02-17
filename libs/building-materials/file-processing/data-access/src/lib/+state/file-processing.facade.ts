import { Injectable, inject } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as FileProcessingActions from './file-processing.actions';
import * as FileProcessingFeature from './file-processing.reducer';
import * as FileProcessingSelectors from './file-processing.selectors';

@Injectable()
export class FileProcessingFacade {
  private readonly store = inject(Store);

  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  loaded$ = this.store.pipe(select(FileProcessingSelectors.selectFileProcessingLoaded));
  allFileProcessing$ = this.store.pipe(select(FileProcessingSelectors.selectAllFileProcessing));
  selectedFileProcessing$ = this.store.pipe(select(FileProcessingSelectors.selectEntity));

  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */
  init() {
    this.store.dispatch(FileProcessingActions.initFileProcessing());
  }
}
