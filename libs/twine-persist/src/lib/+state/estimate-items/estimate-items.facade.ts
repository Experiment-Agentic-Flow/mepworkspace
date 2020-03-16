import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { EstimateItemsPartialState } from './estimate-items.reducer';
import { estimateItemsQuery } from './estimate-items.selectors';
import { AddEstimateItem, SelectEstimateItems, ClearEstimateItemsState } from './estimate-items.actions';
import { EstimateItemDto } from 'apps/twineui/src/app/dto/estimate-item';

@Injectable()
export class EstimateItemsFacade {
  selectedEstimateItems$ = this.store.pipe(select(estimateItemsQuery.getSelectedEstimateItems));
  error$ = this.store.pipe(select(estimateItemsQuery.getError));

  constructor(private store: Store<EstimateItemsPartialState>) { }

  addEstimateItem(estimateItem: EstimateItemDto) {
    this.store.dispatch(new AddEstimateItem(estimateItem));
  }

  selectEstimateItems(id: string) {
    this.store.dispatch(new SelectEstimateItems(id));
  }

  clearEstimateItemsState() {
    this.store.dispatch(new ClearEstimateItemsState());
  }
}
