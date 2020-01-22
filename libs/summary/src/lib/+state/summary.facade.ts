import { ItemDetailsComponent } from './../../../../content-data/src/lib/components/item-details/item-details.component';
import { ReplaySubject } from 'rxjs';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { SummaryPartialState } from './summary.reducer';
import { summaryQuery } from './summary.selectors';
import { LoadSummary, UpdatePricedItemNetPrice, UpdatePricedItemDiscountMultiplier, UpdatePricedItemLaborHours, UpdateSelectedPricedItems, BulkUpdatePricedItemDiscountMultiplier, SaveSummary, ApplyPricingUpdate, UpdatePricedItemVendor, RequestVendorQuote } from './summary.actions';
import { TakeoffSummary } from '../models/takeoff-summary.model';
import { MantaEmailRequestModel } from '@hcworkspace/share';
import { VendorQuoteView } from '../models/priced-item.model';
@Injectable()
export class SummaryFacade {

 
  summary$ = this.store.select(summaryQuery.getSummary);
  summaryLoaded$ = this.store.select(summaryQuery.getSummaryLoaded);
  pricedItems$ = this.store.select(summaryQuery.getPricedItems);
  priceUpdateStatus$ = this.store.select(summaryQuery.getPriceUpdateStatus);
  selectedPricedItemIds$ = this.store.select(summaryQuery.getSelectedPricedItemIds);
  vendors$ = this.store.select(summaryQuery.getVendors);
  selectedPricedItems$ = this.store.select(summaryQuery.getSelectedPricedItems);
  totalMaterialCosts$ = this.store.select(summaryQuery.getTotalMaterialCost);
  totalLaborHours$ = this.store.select(summaryQuery.gettotalLaborHours);

  constructor(private store: Store<SummaryPartialState>) {}

  loadSummary() {
    this.store.dispatch(new LoadSummary());
  }

  saveSummary() {
    this.store.dispatch(new SaveSummary());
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

  updatePricedItemVendor(ids: string[], vendor: string) {
    this.store.dispatch(new UpdatePricedItemVendor({ ids, vendor }));
  }
  
  updateSelectedPricedItems(ids: string[]) {
    this.store.dispatch(new UpdateSelectedPricedItems({ ids }));
  }

  applyPricingUpdate() {
    this.store.dispatch(new ApplyPricingUpdate());
  }

  sendQuoteRequest(sendQuoteModel: MantaEmailRequestModel) {
    this.store.dispatch(new RequestVendorQuote(sendQuoteModel));
  }
  

}
