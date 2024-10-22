import { createFeatureSelector, createSelector } from '@ngrx/store';
import { EstimateTakeoffState } from './estimate-takeoff.reducer';

// Lookup the 'EstimateTakeoff' feature state managed by NgRx
export const getEstimateTakeoffState = createFeatureSelector<EstimateTakeoffState>('estimateTakeoff');

export const getSelectedLineItem = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.selectedEstimateLineItem
);

export const getIsLineItemCreated = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.isEstimateItemCreated
);

export const getIsLineItemDuplicated = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.isEstimateItemDuplicated
);

export const getIsLineItemQuantityUpdated = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.isEstimateItemQuantityUpdated
);

export const getIsLineItemQuantitiesUpdated = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.isLineItemQuantitiesUpdated
);

export const getIsLineItemDeleted = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.isEstimateItemDeleted
);

export const getIsLineItemError = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.isEstimateItemError
);

export const getAvailableLineItemSizes = createSelector(getEstimateTakeoffState, (state: EstimateTakeoffState) =>
  state.availableLineItemSizes.map((size) => size.size)
);

export const getIsLineItemDescriptionUniqueError = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.isLineItemDescriptionUniqueError
);

export const getIsAuditTrailLoaded = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.isAuditTrailLoaded
);

export const getIsLineItemReplaced = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.isEstimateItemReplaced
);

export const getSelectedItems = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.selectedItems
);

export const getSelectedTypical = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.selectedTypical
);

export const getDeselectedItems = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.deselectedItems
);

export const estimateTakeoffQuery = {
  getSelectedLineItem,
  getIsLineItemQuantitiesUpdated,
  getIsLineItemCreated,
  getIsLineItemQuantityUpdated,
  getIsLineItemDeleted,
  getIsLineItemDuplicated,
  getIsLineItemError,
  getAvailableLineItemSizes,
  getIsLineItemDescriptionUniqueError,
  getIsAuditTrailLoaded,
  getIsLineItemReplaced,
  getSelectedItems,
  getSelectedTypical,
  getDeselectedItems,
};
