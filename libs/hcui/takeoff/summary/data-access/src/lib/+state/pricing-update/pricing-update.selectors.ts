import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PRICING_UPDATE_KEY, PricingUpdateState as PricingUpdateState } from './pricing-update.reducer';

const getPricingUpdateState =
  createFeatureSelector<PricingUpdateState>(PRICING_UPDATE_KEY);

const getPricingUpdateStatus = createSelector(getPricingUpdateState, (state) => state.pricingUpdateStatus);
const getSignalRConnected = createSelector(getPricingUpdateState, (state) => state.signalRConnected);

export const pricingUpdateQuery = {
  getPricingUpdateStatus,
  getSignalRConnected,
};
