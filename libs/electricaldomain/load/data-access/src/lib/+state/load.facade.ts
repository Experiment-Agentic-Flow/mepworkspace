import { Injectable, inject } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as LoadActions from './load.actions';
import * as LoadFeature from './load.reducer';
import * as LoadSelectors from './load.selectors';

@Injectable()
export class LoadFacade {
  private readonly store = inject(Store);

  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  loaded$ = this.store.pipe(select(LoadSelectors.selectLoadLoaded));
  allLoad$ = this.store.pipe(select(LoadSelectors.selectAllLoad));
  selectedLoad$ = this.store.pipe(select(LoadSelectors.selectEntity));

  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */
  init() {
    this.store.dispatch(LoadActions.initLoad());
  }
}
