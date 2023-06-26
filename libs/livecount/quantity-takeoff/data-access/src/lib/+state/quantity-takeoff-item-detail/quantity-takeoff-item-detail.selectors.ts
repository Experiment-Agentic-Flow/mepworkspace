import { createSelector } from '@ngrx/store';
import { QuantityTakeoffState, getQuantityTakeoffState } from '../quantity-takeoff.reducer';
import { QuantityTakeoffItemDetailsState } from './quantity-takeoff-item-detail.reducer';
import { QuantityTakeoffItemDetails } from '@hcworkspace/livecount/quantity-takeoff/model';

export const getQuantityTakeoffItemDetialsState = createSelector(
  getQuantityTakeoffState,
  (state: QuantityTakeoffState) => state.quantityTakeoffItemDetails
);

export const getQuantityTakeoffItemDetails = createSelector(getQuantityTakeoffItemDetialsState, (state: QuantityTakeoffItemDetails) => {
    const { ...itemDetail } = state
    return itemDetail as QuantityTakeoffItemDetails;
});

export const getIsItemDescriptionUniqueError = createSelector(
  getQuantityTakeoffItemDetialsState,
  (state: QuantityTakeoffItemDetailsState) => state.isItemDescriptionUniqueError
);

export const getItemDescription = createSelector(
  getQuantityTakeoffItemDetialsState,
  (state: QuantityTakeoffItemDetailsState) => state.itemDescription
);

export const getItemType = createSelector(
  getQuantityTakeoffItemDetialsState,
  (state: QuantityTakeoffItemDetailsState) => state.itemType
);