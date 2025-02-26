import { createFeatureSelector, createSelector } from '@ngrx/store';
import { MANUFACTURER_PRICE_UPDATE_KEY, ManufacturerPriceUpdateState } from './manufacturer-price-update.reducer';

const getManufacturerPriceUpdateState =
  createFeatureSelector<ManufacturerPriceUpdateState>(MANUFACTURER_PRICE_UPDATE_KEY);

const getPricingUpdateStatus = createSelector(getManufacturerPriceUpdateState, (state) => state.pricingUpdateStatus);
const getSignalRConnected = createSelector(getManufacturerPriceUpdateState, (state) => state.signalRConnected);

export const manufacturerPriceUpdateQuery = {
  getPricingUpdateStatus,
  getSignalRConnected,
};
