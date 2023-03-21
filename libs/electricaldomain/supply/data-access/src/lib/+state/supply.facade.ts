import { Injectable } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as SupplyActions from './supply.actions';
import * as SupplyFeature from './supply.reducer';
import * as SupplySelectors from './supply.selectors';

@Injectable()
export class SupplyFacade {
  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  loaded$ = this.store.pipe(select(SupplySelectors.getSupplyLoaded));
  allSupply$ = this.store.pipe(select(SupplySelectors.getAllSupply));
  selectedSupply$ = this.store.pipe(select(SupplySelectors.getSelected));

  fetchedSupply$ = this.store.pipe(select(SupplySelectors.fetchedSupply));
  fetchedPhaseOptions$ = this.store.pipe(select(SupplySelectors.fetchedPhaseOptions));
  fetchedFrequencyOptions$ = this.store.pipe(select(SupplySelectors.fetchedFrequencyOptions));
  isLoaded$ = this.store.pipe(select(SupplySelectors.isLoaded));
  fetchedSystemEarthingOptions$ = this.store.pipe(select(SupplySelectors.fetchedSystemEarthingOptions));

  constructor(private readonly store: Store) {
    this.init();
  }

  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */
  init() {
    this.store.dispatch(SupplyActions.initSupply());
  }
}
