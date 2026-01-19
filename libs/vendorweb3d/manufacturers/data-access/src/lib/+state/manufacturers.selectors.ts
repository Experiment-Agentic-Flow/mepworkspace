import { createFeatureSelector, createSelector } from '@ngrx/store';
import { MANUFACTURERS_FEATURE_KEY, ManufacturersState } from './manufacturers.reducer';

export const selectManufacturersState = createFeatureSelector<ManufacturersState>(MANUFACTURERS_FEATURE_KEY);

export const selectManufacturersData = createSelector(
  selectManufacturersState, 
  (state) => state.manufacturersData
);

export const selectManufacturersItems = createSelector(
  selectManufacturersState,
  (state) => state.manufacturersData?.items
);

export const selectManufacturersLoading = createSelector(
  selectManufacturersState, 
  (state) => state.loading
);

export const selectManufacturersPageNumber = createSelector(
  selectManufacturersState,
  (state) => state.manufacturersData?.pageNumber
);

export const selectManufacturersTotalPages = createSelector(
  selectManufacturersState,
  (state) => state.manufacturersData?.totalPages
);

export const selectManufacturersPageSize = createSelector(
  selectManufacturersState,
  (state) => state.manufacturersData?.pageSize
);

export const manufacturersQuery = {
  selectManufacturersData,
  selectManufacturersItems,
  selectManufacturersLoading,
  selectManufacturersPageNumber,
  selectManufacturersTotalPages,
  selectManufacturersPageSize
};
