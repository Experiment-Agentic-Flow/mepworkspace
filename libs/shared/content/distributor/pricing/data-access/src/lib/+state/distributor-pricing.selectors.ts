import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DISTRIBUTOR_PRICING_FEATURE_KEY, DistributorPricingState } from './distributor-pricing.reducer';

const getDistributorPricingState = createFeatureSelector<DistributorPricingState>(DISTRIBUTOR_PRICING_FEATURE_KEY);

const getPricingRequestId = createSelector(
  getDistributorPricingState,
  (state: DistributorPricingState) => state.pricingRequestId
);

const getSelectedDistributors = createSelector(
  getDistributorPricingState,
  (state: DistributorPricingState) => state.selectedDistributors
);

const getIsApplyingPrices = createSelector(
  getDistributorPricingState,
  (state: DistributorPricingState) => state.isApplyingPrices
);

const displayAlternatesItems = createSelector(
  getDistributorPricingState,
  (state: DistributorPricingState) => state.displayAlternatesItems
);

export const distributorPricingQuery = {
  getDistributorPricingState,
  getPricingRequestId,
  getSelectedDistributors,
  getIsApplyingPrices,
  displayAlternatesItems,
};
