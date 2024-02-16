import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { SummaryPartialState } from './summary.reducer';
import { summaryQuery } from './summary.selectors';
import {
  LoadContacts,
  LoadSummaryNotification,
  ApplyPricingUpdateforEstimateLineItems,
  FilterSummaryPricingUpdateItems,
  FilterSummaryMissingPriceItems,
  FilterSummaryMissingLaborItems,
  ClearNotificationsFilter,
  CheckingPriceUpdateForEstimateLineItems,
  PriceUpdateEstimateLineItemsLoaded,
  ManufacturerPricingUpdate,
  SummaryLoaded,
  SummaryUnloaded,
} from './summary.actions';
import { EstimateLineItemPriceUpdate } from '../models/estimate-line-item-price-update.model';

@Injectable({
  providedIn: 'root',
})
export class SummaryFacade {
  summaryNotifications$ = this.store.select(summaryQuery.getSummaryNotifications);
  summaryNotificationLoaded$ = this.store.select(summaryQuery.getSummaryNotificationLoaded);

  priceUpdateEstimateLineItems$ = this.store.select(summaryQuery.getPriceUpdateEstimateLineItems);
  priceUpdateEstimateLineItemsLoaded$ = this.store.select(summaryQuery.getPriceUpdateEstimateLineItemsLoaded);
  isPriceUpdateForEstimateLineItemsInProgress$ = this.store.select(
    summaryQuery.getPriceUpdateEstimateLineItemsInProgress
  );
  isPriceUpdateForEstimateLineItemsCompleted$ = this.store.select(
    summaryQuery.getPriceUpdateEstimateLineItemsIsCompleted
  );

  arePricingUpdateItemsFiltered$ = this.store.select(summaryQuery.getArePricingUpdateItemsFiltered);
  areMissingPriceItemsFiltered$ = this.store.select(summaryQuery.getAreMissingPriceItemsFiltered);
  areMissingLaborItemsFiltered$ = this.store.select(summaryQuery.getAreMissingLaborItemsFiltered);

  summaryGridLoaded$ = this.store.select(summaryQuery.getSummaryGridLoaded);

  pricingUpdateStatus$ = this.store.select(summaryQuery.getPricingUpdateStatus);

  constructor(private store: Store<SummaryPartialState>) {}

  summaryLoaded(manufacturerPriceUpdateId: string) {
    this.store.dispatch(new SummaryLoaded(manufacturerPriceUpdateId));
  }

  summaryUnloaded(manufacturerPriceUpdateId: string) {
    this.store.dispatch(new SummaryUnloaded(manufacturerPriceUpdateId));
  }

  manufacturerPricingUpdate(groupId: string, estimateId: string, acceptMockPriceUpdates: boolean) {
    this.store.dispatch(new ManufacturerPricingUpdate(groupId, estimateId, acceptMockPriceUpdates));
  }

  loadSummaryNotifications() {
    this.store.dispatch(new LoadSummaryNotification());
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

  clearNotificationsFilter() {
    this.store.dispatch(new ClearNotificationsFilter());
  }
}
