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

export const getSelectedLineItem = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.selectedEstimateLineItem
);

export const getIsLineItemCreated = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.isEstimateItemCreated
);

export const getIsLineItemQuantityUpdated = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.isEstimateItemQuantityUpdated
);

export const getIsLineItemDeleted = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.isEstimateItemDeleted
);

export const getIsLineItemError = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.isEstimateItemError
);

export const getTotalLabor = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.totalLabor
);

export const getTotalPrice = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.totalPrice
);

export const getDrawingBreakdowns = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.drawingBreakdowns
);

export const getWbsBreakdowns = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.wbsBreakdowns
);

export const estimateTakeoffQuery = {
  getEstimateTakeoffActivated,
  getIsAddTakeoffItemSliderOpened,
  getSelectedLineItem,
  getIsLineItemCreated,
  getIsLineItemQuantityUpdated,
  getIsLineItemDeleted,
  getIsLineItemError,
  getTotalLabor,
  getTotalPrice,
  getDrawingBreakdowns,
  getWbsBreakdowns
};
