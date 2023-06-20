import { Injectable, inject } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as CableActions from './cable.actions';
import * as CableFeature from './cable.reducer';
import * as CableSelectors from './cable.selectors';

@Injectable()
export class CableFacade {
  private readonly store = inject(Store);

  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  loaded$ = this.store.pipe(select(CableSelectors.selectCableLoaded));
  allCable$ = this.store.pipe(select(CableSelectors.selectAllCable));
  selectedCable$ = this.store.pipe(select(CableSelectors.selectEntity));

  fetchedCable$ = this.store.pipe(select(CableSelectors.fetchedCable));
  fetchedEuroClassificationOptions$ = this.store.pipe(select(CableSelectors.fetchedEuroClassificationOptions));

  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */
  init() {
    this.store.dispatch(CableActions.initCable());
  }
}
