import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { SummaryPartialState } from './summary.reducer';
import { summaryQuery } from './summary.selectors';
import { LoadSummary,  UpdatePricedItemNetPrice, UpdatePricedItemDiscountMultiplier, UpdatePricedItemLaborHours, UpdateSelectedPricedItems, BulkUpdatePricedItemDiscountMultiplier} from './summary.actions';
import { Observable } from 'rxjs';
import { PricedItem } from '../models/priced-item.model';

@Injectable()
export class SummaryFacade {

  summaryLoaded$ = this.store.select(summaryQuery.getSummaryLoaded);
  pricedItems$ = this.store.select(summaryQuery.getPricedItems);
  quotedItems$ = this.store.select(summaryQuery.getQuotedItems);
  selectedPricedItemIds$ = this.store.select(summaryQuery.getSelectedPricedItemIds);

  constructor(private store: Store<SummaryPartialState>) {}

  loadSummary() {
    this.store.dispatch(new LoadSummary());
  }

  updatePricedItemDiscountMultiplier(ids: string[], discountMultiplier: number) {
    this.store.dispatch(new UpdatePricedItemDiscountMultiplier({ ids, discountMultiplier }));
  }

  bulkUpdatePricedItemDiscountMultiplier(discountMultiplier: number) {
    this.store.dispatch(new BulkUpdatePricedItemDiscountMultiplier({ discountMultiplier }));
  }

  updatePricedItemNetPrice(ids: string[], netPrice : number) {
    this.store.dispatch(new UpdatePricedItemNetPrice({ ids, netPrice }));
  }

  updatePricedItemLaborHours(ids: string[], laborHours: number) {
    this.store.dispatch(new UpdatePricedItemLaborHours({ ids, laborHours }));
  }

  updateSelectedPricedItems(ids: string[]) {
    this.store.dispatch(new UpdateSelectedPricedItems({ ids }));
  }

}
