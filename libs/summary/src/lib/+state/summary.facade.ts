import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { SummaryPartialState } from './summary.reducer';
import { summaryQuery } from './summary.selectors';
import { LoadSummary,  UpdatePricedItemNetPrice, UpdatePricedItemDiscountMultiplier, UpdatePricedItemLaborHours, UpdateSelectedPricedItems} from './summary.actions';

@Injectable()
export class SummaryFacade {

  summaryLoaded$ = this.store.select(summaryQuery.getSummaryLoaded);
  pricedItems$ = this.store.select(summaryQuery.getPricedItems);
  quotedItems$ = this.store.select(summaryQuery.getQuotedItems);
  selectedPricedItems$ = this.store.select(summaryQuery.getSelectedPricedItems);

  constructor(private store: Store<SummaryPartialState>) {}

  loadSummary() {
    this.store.dispatch(new LoadSummary());
  }

  updatePricedItemDiscountMultiplier(ids: string[], discountMultiplier: number) {
    this.store.dispatch(new UpdatePricedItemDiscountMultiplier({ ids, discountMultiplier }));
  }

  updatePricedItemNetPrice(id: string, netPrice : number) {
    this.store.dispatch(new UpdatePricedItemNetPrice({ id, netPrice }));
  }

  updatePricedItemLaborHours(id: string, laborHours: number) {
    this.store.dispatch(new UpdatePricedItemLaborHours({ id, laborHours }));
  }

  updateSelectedPricedItems(ids: string[]) {
    this.store.dispatch(new UpdateSelectedPricedItems({ ids }));
  }

}
