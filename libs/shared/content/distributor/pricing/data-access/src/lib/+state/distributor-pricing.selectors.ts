import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DISTRIBUTOR_PRICING_FEATURE_KEY, DistributorPricingState } from './distributor-pricing.reducer';

const getDistributorPricingState = createFeatureSelector<DistributorPricingState>(DISTRIBUTOR_PRICING_FEATURE_KEY);

const getCorrelationId = createSelector(getDistributorPricingState, (state: DistributorPricingState) => state.correlationId);

const getSelectedDistributors = createSelector(getDistributorPricingState, (state: DistributorPricingState) => state.selectedDistributors);

export const distributorPricingQuery = {
  getDistributorPricingState,
  getCorrelationId,
  getSelectedDistributors
};
