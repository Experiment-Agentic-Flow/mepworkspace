import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { EstimateItemsPartialState } from './estimate-items-state.interface';
import { estimateItemsQuery } from './estimate-items.selectors';
import { SelectEstimateItems, ClearEstimateItemsState, SelectEstimateItem } from './estimate-items.actions';
import { EstimateItemModel } from '@hcworkspace/ecui/shared/estimates/model';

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

  selectEstimateItem(estimateItem: EstimateItemModel) {
    this.store.dispatch(new SelectEstimateItem(estimateItem));
  }
}
