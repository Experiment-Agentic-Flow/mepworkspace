import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { EstimateItemsPartialState } from './estimate-items.reducer';
import { estimateItemsQuery } from './estimate-items.selectors';
import { SelectEstimateItems, ClearEstimateItemsState, SelectEstimateItem } from './estimate-items.actions';

// The EstimateItemsFacade is only used by ECUI's graphical takeoff, and not used by ECUI anywhere elese
// Here is a minimal representation of the EstimateItem for the facade to use
export interface EstimateItem {
  id: string; 
  estimateId: string;
  description: string;
}

@Injectable()
export class EstimateItemsFacade {
  selectedEstimateItems$ = this.store.pipe(select(estimateItemsQuery.getSelectedEstimateItems));
  error$ = this.store.pipe(select(estimateItemsQuery.getError));
  selectedEstimateItem$ = this.store.pipe(select(estimateItemsQuery.getSelectedEstimateItem));

  constructor(private store: Store<EstimateItemsPartialState>) { }

  selectEstimateItems(id: string) {
    this.store.dispatch(new SelectEstimateItems(id));
  }

  clearEstimateItemsState() {
    this.store.dispatch(new ClearEstimateItemsState());
  }

  selectEstimateItem(estimateItem: EstimateItem) {
    this.store.dispatch(new SelectEstimateItem(estimateItem));
  }
}
