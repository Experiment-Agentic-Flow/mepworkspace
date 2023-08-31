import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DISTRIBUTOR_PRICING_FEATURE_KEY, DistributorPricingState } from './distributor-pricing.reducer';

const getDistributorPricingState = createFeatureSelector<DistributorPricingState>(DISTRIBUTOR_PRICING_FEATURE_KEY);

const getPricingRequestId = createSelector(getDistributorPricingState, (state: DistributorPricingState) => state.pricingRequestId);

const getSelectedDistributors = createSelector(getDistributorPricingState, (state: DistributorPricingState) => state.selectedDistributors);

const getIsApplyingPrices = createSelector(getDistributorPricingState, (state: DistributorPricingState) => state.isApplyingPrices);

const dispalyAlternatesItems = createSelector(getDistributorPricingState, (state: DistributorPricingState) => state.dispalyAlternatesItems);

export const distributorPricingQuery = {
  getDistributorPricingState,
  getPricingRequestId,
  getSelectedDistributors,
  getIsApplyingPrices,
  dispalyAlternatesItems
};
