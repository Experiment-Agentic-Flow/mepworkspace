import { Inject, Injectable } from '@angular/core';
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
  StartUpdatePricing,
} from './summary.actions';
import { EstimateLineItemPriceUpdate } from '../models/estimate-line-item-price-update.model';
import { createSignalRHub, stopSignalRHub, findHub } from 'ngrx-signalr-core';
import { SummaryDataAccessConfig } from '../config/summary.config';
import { ManufacturerUpdateModel } from '../models/manufacturer-update.model';

export const ngrxSignalr = {
  createSignalRHub,
  stopSignalRHub,
  findHub,
};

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

  constructor(
    @Inject(SummaryDataAccessConfig) private summaryDataAccessConfig: SummaryDataAccessConfig,
    private store: Store<SummaryPartialState>
  ) {}

  createPricingUpdateHubConnection(userId: string) {
    const hub = {
      url: `${this.summaryDataAccessConfig.pricingUpdateHubConfig.url}?groupId=${userId}`,
      hubName: this.summaryDataAccessConfig.pricingUpdateHubConfig.hubName,
      automaticReconnect: true,
    };
    this.store.dispatch(ngrxSignalr.createSignalRHub(hub));
  }

  disconnectPricingUpdateHub(userId: string) {
    const hub = {
      url: `${this.summaryDataAccessConfig.pricingUpdateHubConfig.url}?groupId=${userId}`,
      hubName: this.summaryDataAccessConfig.pricingUpdateHubConfig.hubName,
    };
    this.store.dispatch(ngrxSignalr.stopSignalRHub(hub));
  }

  startUpdatePricing(manufacturerUpdateModel: ManufacturerUpdateModel) {
    this.store.dispatch(new StartUpdatePricing(manufacturerUpdateModel));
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
