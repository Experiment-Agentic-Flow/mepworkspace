import { Injectable, inject } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as DistributionboardActions from './distributionboard.actions';
import * as DistributionboardFeature from './distributionboard.reducer';
import * as DistributionboardSelectors from './distributionboard.selectors';

@Injectable()
export class DistributionboardFacade {
  private readonly store = inject(Store);

  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  loaded$ = this.store.pipe(select(DistributionboardSelectors.selectDistributionboardLoaded));
  allDistributionboard$ = this.store.pipe(select(DistributionboardSelectors.selectAllDistributionboard));
  selectedDistributionboard$ = this.store.pipe(select(DistributionboardSelectors.selectEntity));

  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */
  init() {
    this.store.dispatch(DistributionboardActions.initDistributionboard());
  }
}
