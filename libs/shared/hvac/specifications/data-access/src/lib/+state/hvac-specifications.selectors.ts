import { createFeatureSelector, createSelector } from '@ngrx/store';
import { HvacSpecificationsState, HVAC_SPECIFICATIONS_FEATURE_KEY } from './hvac-specifications.reducer';

// Lookup the 'hvac-specifications' feature state managed by NgRx
const getHvacSpecificationsState = createFeatureSelector<HvacSpecificationsState>(HVAC_SPECIFICATIONS_FEATURE_KEY);

const getSelectedShopId = createSelector(
  getHvacSpecificationsState,
  (state: HvacSpecificationsState) => state.selectedShopId
);

const getShops = createSelector(
  getHvacSpecificationsState,
  (state: HvacSpecificationsState) => state.shops
);

export const hvacSpecificationsQuery = {
  getSelectedShopId,
  getShops,
};
