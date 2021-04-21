import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as DirectCostsActions from './direct-costs.actions';
import { DirectCostsPartialState } from './direct-costs.reducer';
import { directCostsQuery } from './direct-costs.selectors';

@Injectable()
export class DirectCostsFacade {
  isPanelOpened$ = this.store.select(directCostsQuery.getIsPanelOpened);
  directCostsLoaded$ = this.store.select(directCostsQuery.getDirectCostsLoaded);
  directCostsLoadedStatus$ = this.store.select(directCostsQuery.getDirectCostsLoadedStatus);

  constructor(private store: Store<DirectCostsPartialState>) {}

  togglePanel(opened: boolean) {
    this.store.dispatch(DirectCostsActions.togglePanel({ opened }));
  }

  loadDirectCosts(contractId) {
    this.store.dispatch(DirectCostsActions.loadDirectCosts({ contractId: contractId }));
  }
}
