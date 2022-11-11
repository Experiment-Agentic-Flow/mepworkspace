import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ESTIMATEITEMS_FEATURE_KEY, EstimateItemsState } from './estimate-items.reducer';

// Lookup the 'EstimateItems' feature state managed by NgRx
const getEstimateItemsState = createFeatureSelector<EstimateItemsState>(ESTIMATEITEMS_FEATURE_KEY);
const getError = createSelector(
  getEstimateItemsState,
  (state: EstimateItemsState) => state.error
);

const getSelectedEstimateItems = createSelector(
  getEstimateItemsState,
  (state: EstimateItemsState) => state.item
);

const getSelectedEstimateItem = createSelector(
  getEstimateItemsState,
  (state: EstimateItemsState) => state.selectedEstimateItem
);

const getEmptyEstimateItemSelectedFlag = createSelector(
  getEstimateItemsState,
  (state: EstimateItemsState) => state.isEmptyEstimateItemSelected
);

export const estimateItemsQuery = {
  getError,
  getSelectedEstimateItems,
  getSelectedEstimateItem,
  getEmptyEstimateItemSelectedFlag
};
