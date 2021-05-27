import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { DirectCost } from '../models/direct-cost';
import * as DirectCostsActions from './direct-costs.actions';
import { DirectCostsPartialState } from './direct-costs.reducer';
import { directCostsQuery } from './direct-costs.selectors';

@Injectable()
export class DirectCostsFacade {
  isPanelOpened$ = this.store.select(directCostsQuery.getIsPanelOpened);
  directCostsLoaded$ = this.store.select(directCostsQuery.getDirectCostsLoaded);
  directCostsLoadedStatus$ = this.store.select(directCostsQuery.getDirectCostsLoadedStatus);
  totalCost$ = this.store.select(directCostsQuery.getTotalCost);

  constructor(private store: Store<DirectCostsPartialState>) {}

  togglePanel(opened: boolean) {
    this.store.dispatch(DirectCostsActions.togglePanel({ opened }));
  }

  loadDirectCosts(contractId: string) {
    this.store.dispatch(DirectCostsActions.loadDirectCosts({ contractId }));
  }

  saveDirectCost(directCost: DirectCost) {
    this.store.dispatch(DirectCostsActions.saveDirectCost({ directCost: directCost }));
  }

  calculateTotalCost(quantity: number, cost: number) {
    this.store.dispatch(DirectCostsActions.calculateTotalCost({ quantity: quantity, cost: cost }));
  }

  resetTotalCost() {
    this.store.dispatch(DirectCostsActions.resetTotalCost());
  }
}
