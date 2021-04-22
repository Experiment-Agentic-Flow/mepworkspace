import { PricedItem } from './../models/priced-item.model';
import { TakeoffSummaryModel } from './../models/takeoff-summary.model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SUMMARY_FEATURE_KEY, SummaryState } from './summary.reducer';
import { Vendor } from '../models/vendor.model';

const getSummaryState = createFeatureSelector<SummaryState>(SUMMARY_FEATURE_KEY);

const getSummary = createSelector(getSummaryState, (state) => state.summary);

const getSummaryLoaded = createSelector(getSummaryState, (state: SummaryState) => state.summaryLoaded);

const getError = createSelector(getSummaryState, (state: SummaryState) => state.error);

const getPriceUpdateStatus = createSelector(getSummaryState, (state) => state.priceUpdateStatus);

const getPricedItems = createSelector(getSummaryState, getSummaryLoaded, (state: SummaryState, isLoaded) => {
  return isLoaded ? state.summary.pricedItems : [];
});

const getSelectedPricedItemIds = createSelector(getSummaryState, getSummaryLoaded, (state: SummaryState, isLoaded) => {
  return isLoaded ? state.selectedPricedItemIds : [];
});

const getTotalMaterialCost = createSelector(getSummaryState, getSummaryLoaded, (state: SummaryState, isLoaded) => {
  return isLoaded ? state.summary.materialTotal : 0;
});

const gettotalLaborHours = createSelector(getSummaryState, getSummaryLoaded, (state: SummaryState, isLoaded) => {
  return isLoaded ? state.summary.totalLaborHours : 0;
});

const getSelectedPricedItems = createSelector(getSummaryState, getSummaryLoaded, (state: SummaryState) => {
  const summary: TakeoffSummaryModel = new TakeoffSummaryModel();
  const pricedItemList = new Array<PricedItem>();
  state.summary.pricedItems.forEach((x) => {
    const splitY = state.selectedPricedItemIds.toString().split(',');
    const targetX = splitY.indexOf(x.id);

    if (targetX !== -1) {
      const pricedItemTarget = state.summary.pricedItems.find((z) => z.id === splitY[targetX]);
      pricedItemList.push(pricedItemTarget);
      summary.id = state.summary.id;
      summary.pricedItems = pricedItemList;
    }
  });
  return summary ? summary : null;
});

const getVendors = createSelector(getSummaryState, getSummaryLoaded, (state: SummaryState, isLoaded) => {
  const vendorViewArray = new Array<Vendor>();
  if (isLoaded) {
    if (state.summary) {
      if (state.summary.pricedItems) {
        const summarRecs = state.summary.pricedItems;

        const vendorArray = [...new Set(summarRecs.map((pi) => pi.vendor))];
        vendorArray.sort();

        vendorArray.forEach((vendor) => {
          const venViewSingle = { vendor };
          vendorViewArray.push(venViewSingle);
        });
      }
    }
  }
  return isLoaded ? vendorViewArray : [];
});

const getSummaryNotificationLoaded = createSelector(
  getSummaryState,
  (state: SummaryState) => state.summaryNotificationLoaded
);

const getSummaryNotifications = createSelector(
  getSummaryState,
  getSummaryNotificationLoaded,
  (state: SummaryState, isLoaded) =>
    isLoaded ? state.summaryNotification : { missingLaborCount: 0, missingNetPriceCount: 0 }
);

const getPriceUpdateEstimateLineItemsLoaded = createSelector(
  getSummaryState,
  (state: SummaryState) => state.priceUpdateEstimateLineItemsLoaded
);

const getPriceUpdateEstimateLineItems = createSelector(
  getSummaryState,
  getPriceUpdateEstimateLineItemsLoaded,
  (state: SummaryState, isLoaded) => (isLoaded ? state.priceUpdateEstimateLineItems : [])
);

const getPriceUpdateEstimateLineItemsInProgress = createSelector(
  getSummaryState,
  (state: SummaryState) => (state.priceUpdateEstimateLineItemsInProgress)
);

const getPriceUpdateEstimateLineItemsIsCompleted = createSelector(
  getSummaryState,
  (state: SummaryState) => (state.priceUpdateEstimateLineItemsCompleted)
);

const getArePricingUpdateItemsFiltered = createSelector(
  getSummaryState,
  (state: SummaryState) => (state.filterPricingUpdateItems)
);

const getAreMissingPriceItemsFiltered = createSelector(
  getSummaryState,
  (state: SummaryState) => (state.filterMissingPriceItems)
);

const getAreMissingLaborItemsFiltered = createSelector(
  getSummaryState,
  (state: SummaryState) => (state.filterMissingLaborItems)
);

const getSummaryGridLoaded = createSelector(
  getSummaryState,
  (state: SummaryState) => state.summaryGridLoaded
);

export const summaryQuery = {
  getSummaryLoaded,
  getSummary,
  getError,
  getPricedItems,
  getSelectedPricedItemIds,
  getPriceUpdateStatus,
  getVendors,
  getSelectedPricedItems,
  getTotalMaterialCost,
  gettotalLaborHours,
  getSummaryNotificationLoaded,
  getSummaryNotifications,
  getPriceUpdateEstimateLineItemsLoaded,
  getPriceUpdateEstimateLineItems,
  getPriceUpdateEstimateLineItemsInProgress,
  getPriceUpdateEstimateLineItemsIsCompleted,
  getArePricingUpdateItemsFiltered,
  getAreMissingPriceItemsFiltered,
  getAreMissingLaborItemsFiltered,
  getSummaryGridLoaded
};
