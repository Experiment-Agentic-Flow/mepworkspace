import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SUMMARY_FEATURE_KEY, SummaryState } from './summary.reducer';

const getSummaryState = createFeatureSelector<SummaryState>(SUMMARY_FEATURE_KEY);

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
  (state: SummaryState) => state.priceUpdateEstimateLineItemsInProgress
);

const getPriceUpdateEstimateLineItemsIsCompleted = createSelector(
  getSummaryState,
  (state: SummaryState) => state.priceUpdateEstimateLineItemsCompleted
);

const getArePricingUpdateItemsFiltered = createSelector(
  getSummaryState,
  (state: SummaryState) => state.filterPricingUpdateItems
);

const getAreMissingPriceItemsFiltered = createSelector(
  getSummaryState,
  (state: SummaryState) => state.filterMissingPriceItems
);

const getAreMissingLaborItemsFiltered = createSelector(
  getSummaryState,
  (state: SummaryState) => state.filterMissingLaborItems
);

const getSummaryGridLoaded = createSelector(getSummaryState, (state: SummaryState) => state.summaryGridLoaded);

const getReplacedItemDetails = createSelector(getSummaryState, (state: SummaryState) => state.replacedItemDetails);

const getSelectedReplacedItemDetail = createSelector(
  getSummaryState,
  (state: SummaryState) => state.selectedReplacedItemDetail
);

const getPricingUpdateStatus = createSelector(getSummaryState, (state: SummaryState) => state.pricingUpdateStatus);

export const summaryQuery = {
  getSummaryNotificationLoaded,
  getSummaryNotifications,
  getPriceUpdateEstimateLineItemsLoaded,
  getPriceUpdateEstimateLineItems,
  getPriceUpdateEstimateLineItemsInProgress,
  getPriceUpdateEstimateLineItemsIsCompleted,
  getArePricingUpdateItemsFiltered,
  getAreMissingPriceItemsFiltered,
  getAreMissingLaborItemsFiltered,
  getSummaryGridLoaded,
  getReplacedItemDetails,
  getSelectedReplacedItemDetail,
  getPricingUpdateStatus,
};
