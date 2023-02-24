import { createFeatureSelector, createSelector } from '@ngrx/store';
import { HvacSpecificationsState, HVAC_SPECIFICATIONS_FEATURE_KEY } from './hvac-specifications.reducer';

// Lookup the 'hvac-specifications' feature state managed by NgRx
const getHvacSpecificationsState = createFeatureSelector<HvacSpecificationsState>(HVAC_SPECIFICATIONS_FEATURE_KEY);

const getSelectedShopId = createSelector(
  getHvacSpecificationsState,
  (state: HvacSpecificationsState) => {
    console.log(new Date().toLocaleTimeString(), 'getSelectedShopId selector: ', 'getSelectedShopId'); //TODO remove

    return state.selectedShopId;
  }
);

const getShops = createSelector( //TODO to be removed when shops are not needed for debugging
  getHvacSpecificationsState,
  (state: HvacSpecificationsState) => state.shops
);

export const hvacSpecificationsQuery = {
  getSelectedShopId,
  getShops,
};
