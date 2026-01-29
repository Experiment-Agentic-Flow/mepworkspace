import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { SummaryPartialState } from './summary.reducer';
import { summaryQuery } from './summary.selectors';
import {
  LoadContacts,
  LoadSummaryNotification,
  FilterSummaryPricingUpdateItems,
  FilterSummaryMissingPriceItems,
  FilterSummaryMissingLaborItems,
  ClearNotificationsFilter,
  CheckingPriceUpdateForEstimateLineItems,
  PriceUpdateEstimateLineItemsLoaded,
  CreateAndSendQuote,
  SummaryActionTypes,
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

  createAndSendQuoteSuccess$ = this.actions$.pipe(ofType(SummaryActionTypes.CreateAndSendQuoteSuccess));
  createAndSendQuoteError$ = this.actions$.pipe(ofType(SummaryActionTypes.CreateAndSendQuoteError));

  summaryGridLoaded$ = this.store.select(summaryQuery.getSummaryGridLoaded);

  constructor(
    private store: Store<SummaryPartialState>,
    private actions$: Actions
  ) {}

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

  createAndSendQuote(itemIds: string[], sendQuoteModel: any) {
    this.store.dispatch(new CreateAndSendQuote({ itemIds, sendQuoteModel }));
  }
}
