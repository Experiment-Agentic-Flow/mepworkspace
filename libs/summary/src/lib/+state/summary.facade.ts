import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { SummaryPartialState } from './summary.reducer';
import { summaryQuery } from './summary.selectors';
import { LoadSummary,  UpdatePricedItemNetPrice, UpdatePricedItemDiscountMultiplier, UpdatePricedItemLaborHours, UpdateSelectedPricedItems, BulkUpdatePricedItemDiscountMultiplier, SaveSummary, ApplyPricingUpdate} from './summary.actions';
import { TakeoffSummary } from '../models/takeoff-summary.model';
import { of } from 'rxjs';

@Injectable()
export class SummaryFacade {
  summary$ = this.store.select(summaryQuery.getSummary);
  summaryLoaded$ = this.store.select(summaryQuery.getSummaryLoaded);
  pricedItems$ = this.store.select(summaryQuery.getPricedItems);
  quotedItems$ = this.store.select(summaryQuery.getQuotedItems);
  selectedPricedItemIds$ = this.store.select(summaryQuery.getSelectedPricedItemIds);
  priceUpdate$ = of({ updateDate: '2019-10-05'});

  constructor(private store: Store<SummaryPartialState>) {}

  loadSummary() {
    this.store.dispatch(new LoadSummary());
  }

  saveSummary(summary: TakeoffSummary) {
    this.store.dispatch(new SaveSummary(summary));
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

  applyPricingUpdate() {
    this.store.dispatch(new ApplyPricingUpdate());
  }
}
