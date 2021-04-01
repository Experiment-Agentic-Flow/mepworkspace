import { Injectable } from '@angular/core';

import { select, Store, Action } from '@ngrx/store';

import * as fromDirectCosts from './direct-costs.reducer';
import * as DirectCostsSelectors from './direct-costs.selectors';

@Injectable()
export class DirectCostsFacade {
  loaded$ = this.store.pipe(select(DirectCostsSelectors.getDirectCostsLoaded));
  allDirectCosts$ = this.store.pipe(select(DirectCostsSelectors.getAllDirectCosts));
  selectedDirectCosts$ = this.store.pipe(select(DirectCostsSelectors.getSelected));

  constructor(private store: Store<fromDirectCosts.DirectCostsPartialState>) {}

  dispatch(action: Action) {
    this.store.dispatch(action);
  }
}
