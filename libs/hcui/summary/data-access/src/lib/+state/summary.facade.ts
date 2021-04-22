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
  RequestVendorQuote,
  SaveAndRefreshPage,
  LoadContacts,
  LoadSummaryNotification,
  PriceUpdateEstimateLineItemsLoaded,
  CheckingPriceUpdateForEstimateLineItems,
  ApplyPricingUpdateforEstimateLineItems,
  FilterSummaryPricingUpdateItems,
  FilterSummaryMissingPriceItems,
  FilterSummaryMissingLaborItems,
  ClearNotificationsFilter,
} from './summary.actions';
import { MantaEmailRequestModel } from '../models/send-quote.model';
import { EstimateLineItemPriceUpdate } from '../models/estimate-line-item-price-update.model';

@Injectable({
  providedIn: 'root',
})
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
  summaryNotifications$ = this.store.select(summaryQuery.getSummaryNotifications);
  summaryNotificationLoaded$ = this.store.select(summaryQuery.getSummaryNotificationLoaded);

  priceUpdateEstimateLineItems$ = this.store.select(summaryQuery.getPriceUpdateEstimateLineItems);
  priceUpdateEstimateLineItemsLoaded$ = this.store.select(summaryQuery.getPriceUpdateEstimateLineItemsLoaded);
  isPriceUpdateForEstimateLineItemsInProgress$ = this.store.select(summaryQuery.getPriceUpdateEstimateLineItemsInProgress);
  isPriceUpdateForEstimateLineItemsCompleted$ = this.store.select(summaryQuery.getPriceUpdateEstimateLineItemsIsCompleted);

  arePricingUpdateItemsFiltered$ = this.store.select(summaryQuery.getArePricingUpdateItemsFiltered);
  areMissingPriceItemsFiltered$ = this.store.select(summaryQuery.getAreMissingPriceItemsFiltered);
  areMissingLaborItemsFiltered$ = this.store.select(summaryQuery.getAreMissingLaborItemsFiltered);

  summaryGridLoaded$ = this.store.select(summaryQuery.getSummaryGridLoaded);

  constructor(private store: Store<SummaryPartialState>) { }

  loadSummary() {
    this.store.dispatch(new LoadSummary());
  }

  loadSummaryNotifications() {
    this.store.dispatch(new LoadSummaryNotification());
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

  sendQuoteRequest(sendQuoteModel: MantaEmailRequestModel) {
    this.store.dispatch(new RequestVendorQuote(sendQuoteModel));
  }

  saveAndRefreshPage() {
    this.store.dispatch(new SaveAndRefreshPage());
  }

  loadContacts() {
    this.store.dispatch(new LoadContacts());
  }

  checkingPriceUpdateForEstimateLineItems() {
    this.store.dispatch(new CheckingPriceUpdateForEstimateLineItems());
  }

  priceUpdateEstimateLineItemsLoaded(lineItems: EstimateLineItemPriceUpdate[]) {
    this.store.dispatch(new PriceUpdateEstimateLineItemsLoaded(lineItems));
  }

  applyEstimateLineItemsPricingUpdate() {
    this.store.dispatch(new ApplyPricingUpdateforEstimateLineItems());
  }

  filterSummaryPricingUpdateItems(filterActive: boolean) {
    this.store.dispatch(new FilterSummaryPricingUpdateItems(filterActive));
  }

  filterSummaryMissingPriceItems(filterActive: boolean) {
    this.store.dispatch(new FilterSummaryMissingPriceItems(filterActive));
  }

  filterSummaryMissingLaborItems(filterActive: boolean) {
    this.store.dispatch(new FilterSummaryMissingLaborItems(filterActive));
  }

  clearNotificationsFilter(){
    this.store.dispatch(new ClearNotificationsFilter());
  }
}