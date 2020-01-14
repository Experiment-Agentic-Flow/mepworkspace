import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { SummaryPartialState } from './summary.reducer';
import { summaryQuery } from './summary.selectors';
import {
  LoadSummary,
  UpdatePricedItemNetPrice,
  UpdatePricedItemDiscountMultiplier,
  UpdatePricedItemLaborHours,
  UpdateSelectedPricedItems,
  BulkUpdatePricedItemDiscountMultiplier,
  SaveSummary,
  ApplyPricingUpdate,
  UpdatePricedItemVendor,
  ApplyPricingUpdateWithPayload
} from './summary.actions';
import { TakeoffSummary } from '../models/takeoff-summary.model';
import { LuckinsItemPriceUpdate } from '@hcworkspace/content-data';

@Injectable()
export class SummaryFacade {
  summary$ = this.store.select(summaryQuery.getSummary);
  summaryLoaded$ = this.store.select(summaryQuery.getSummaryLoaded);
  pricedItems$ = this.store.select(summaryQuery.getPricedItems);
  priceUpdateStatus$ = this.store.select(summaryQuery.getPriceUpdateStatus);
  selectedPricedItemIds$ = this.store.select(summaryQuery.getSelectedPricedItemIds);
  vendors$ = this.store.select(summaryQuery.getVendors);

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

  updatePricedItemNetPrice(ids: string[], netPrice: number) {
    this.store.dispatch(new UpdatePricedItemNetPrice({ ids, netPrice }));
  }

  updatePricedItemLaborHours(ids: string[], laborHours: number) {
    this.store.dispatch(new UpdatePricedItemLaborHours({ ids, laborHours }));
  }

  updatePricedItemVendor(ids: string[], vendor: string) {
    this.store.dispatch(new UpdatePricedItemVendor({ ids, vendor }));
  }

  updateSelectedPricedItems(ids: string[]) {
    this.store.dispatch(new UpdateSelectedPricedItems({ ids }));
  }

  applyPricingUpdate() {
    this.store.dispatch(new ApplyPricingUpdate());
  }

  applyPricingUpdatewithPayload(itemsPriceUpdates: LuckinsItemPriceUpdate[]) {
    this.store.dispatch(new ApplyPricingUpdateWithPayload(itemsPriceUpdates));
  }
}
