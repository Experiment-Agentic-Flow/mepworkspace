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

export const getIsDuplicatedSuccessfully = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.isDuplicatedSuccessfully
);

export const getIsLineItemQuantityUpdated = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.isEstimateItemQuantityUpdated
);

export const getIsLineItemsQuantitiesUpdated = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.isLineItemsQuantitiesUpdated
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

export const getAuditTrailExpandedRowDetails = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.auditTrailExpandedRowDetails
);

export const getIsLineItemReplaced = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.isEstimateItemReplaced
);

export const getIsWbsUpdatedSuccessfully = createSelector(
  getEstimateTakeoffState,
  (state: EstimateTakeoffState) => state.isUpdatedWbsSuccessfully
);

export const estimateTakeoffQuery = {
  getSelectedLineItem,
  getIsLineItemsQuantitiesUpdated,
  getIsLineItemCreated,
  getIsLineItemQuantityUpdated,
  getIsLineItemDeleted,
  getIsDuplicatedSuccessfully,
  getIsLineItemError,
  getAvailableLineItemSizes,
  getIsLineItemDescriptionUniqueError,
  getIsAuditTrailLoaded,
  getIsLineItemReplaced,
  getAuditTrailExpandedRowDetails,
  getIsWbsUpdatedSuccessfully
};
