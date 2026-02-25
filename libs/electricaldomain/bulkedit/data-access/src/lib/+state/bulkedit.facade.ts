import { Injectable, inject } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as BulkEditActions from './bulkedit.actions';
import * as BulkEditFeature from './bulkedit.reducer';
import * as BulkEditSelectors from './bulkedit.selectors';

@Injectable()
export class BulkEditFacade {
  private readonly store = inject(Store);

  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  loaded$ = this.store.pipe(select(BulkEditSelectors.selectBulkEditLoaded));
  allBulkEdit$ = this.store.pipe(select(BulkEditSelectors.selectAllBulkEdit));
  selectedBulkEdit$ = this.store.pipe(select(BulkEditSelectors.selectEntity));

  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */
  init() {
    this.store.dispatch(BulkEditActions.initBulkEdit());
  }
}
