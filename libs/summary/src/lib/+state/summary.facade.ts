import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { SummaryPartialState } from './summary.reducer';
import { summaryQuery } from './summary.selectors';
import { LoadPipingItems,  UpdatePipingItemNetPrice, UpdatePipingItemDiscountMultiplier } from './summary.actions';
import { PipingItem } from '../models/piping-item.model';

@Injectable()
export class SummaryFacade {

  pipingItemsLoaded$ = this.store.select(summaryQuery.getPipingItemsLoaded);
  pipingItems$ = this.store.select(summaryQuery.getPipingItems);

  constructor(private store: Store<SummaryPartialState>) {}

  loadPipingItems() {
    this.store.dispatch(new LoadPipingItems());
  }

  updatePipingItemDiscountMultiplier(id: string, discountMultiplier: number) {
    this.store.dispatch(new UpdatePipingItemDiscountMultiplier({ id, discountMultiplier }));
  }

  updatePipingItemNetPrice(id: string, netPrice : number) {
    this.store.dispatch(new UpdatePipingItemNetPrice({ id, netPrice }));
  }

}
