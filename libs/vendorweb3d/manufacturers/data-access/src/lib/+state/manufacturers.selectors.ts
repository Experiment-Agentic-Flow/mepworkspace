import { createFeatureSelector, createSelector } from '@ngrx/store';
import { MANUFACTURERS_FEATURE_KEY, ManufacturersState } from './manufacturers.reducer';

export const selectManufacturersState = createFeatureSelector<ManufacturersState>(MANUFACTURERS_FEATURE_KEY);

export const selectManufacturersData = createSelector(
  selectManufacturersState,
  (state) => state.manufacturersData
);

export const selectManufacturersItems = createSelector(
  selectManufacturersState,
  (state) => state.manufacturersData.items
);

export const selectManufacturersLoading = createSelector(
  selectManufacturersState,
  (state) => state.loading
);

export const selectManufacturersError = createSelector(
  selectManufacturersState,
  (state) => state.errorMessage
);

export const manufacturersQuery = {
  selectManufacturersData,
  selectManufacturersItems,
  selectManufacturersLoading,
  selectManufacturersError
};
