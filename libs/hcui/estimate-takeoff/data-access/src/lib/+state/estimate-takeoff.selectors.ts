import { createFeatureSelector, createSelector } from '@ngrx/store';
import { EstimateTakeoffState } from './estimate-takeoff.reducer';

// Lookup the 'EstimateTakeoff' feature state managed by NgRx
export const getEstimateTakeoffState = createFeatureSelector<EstimateTakeoffState>('estimateTakeoff');

export const getEstimateTakeoffActivated = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.activated
);

export const getIsAddTakeoffItemSliderOpened = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.isAddTakeoffSliderOpened
);

export const getSelectedEstimateLineItem = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.selectedEstimateLineItem
);

export const getIsItemAdded = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.isItemAdded
);

export const estimateTakeoffQuery = {
  getEstimateTakeoffActivated,
  getIsAddTakeoffItemSliderOpened,
  getSelectedEstimateLineItem,
  getIsItemAdded
};
