import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { SummaryPartialState } from './summary.reducer';
import { summaryQuery } from './summary.selectors';
import { LoadPricedItems,  UpdatePricedItemNetPrice, UpdatePricedItemDiscountMultiplier } from './summary.actions';
import { PricedItem } from '../models/priced-item.model';

@Injectable()
export class SummaryFacade {

  pricedItemsLoaded$ = this.store.select(summaryQuery.getPricedItemsLoaded);
  pricedItems$ = this.store.select(summaryQuery.getPricedItems);

  constructor(private store: Store<SummaryPartialState>) {}

  loadPricedItems() {
    this.store.dispatch(new LoadPricedItems());
  }

  updatePricedItemDiscountMultiplier(id: string, discountMultiplier: number) {
    this.store.dispatch(new UpdatePricedItemDiscountMultiplier({ id, discountMultiplier }));
  }

  updatePricedItemNetPrice(id: string, netPrice : number) {
    this.store.dispatch(new UpdatePricedItemNetPrice({ id, netPrice }));
  }

}
