import { Injectable, inject } from '@angular/core';
import { select, Store } from '@ngrx/store';

import * as CableActions from './cable.actions';
import * as CableSelectors from './cable.selectors';

@Injectable()
export class CableFacade {
  private readonly store = inject(Store);

  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  isLoaded$ = this.store.pipe(select(CableSelectors.isLoaded));
  fetchedCable$ = this.store.pipe(select(CableSelectors.fetchedCable));
  fetchedEuroClassificationOptions$ = this.store.pipe(select(CableSelectors.fetchedEuroClassificationOptions));

  constructor() {
    this.init();
  }

  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */
  init() {
    //TODO: Replace this call with some valid one. Dispatching this action is pointless at the moment since it does not have a corresponding effect.
    this.store.dispatch(CableActions.initCable());
  }
}
