import { createSelector } from '@ngrx/store';
import { TakeoffState, getTakeoffState } from '../takeoff.reducer';
import { TakeoffItemDetailsState } from './takeoff-item-detail.reducer';
import { TakeoffItemDetails } from '@hcworkspace/viconext/qty-takeoff/model';

export const getTakeoffItemDetialsState = createSelector(
  getTakeoffState,
  (state: TakeoffState) => state.TakeoffItemDetails
);

export const getTakeoffItemDetails = createSelector(getTakeoffItemDetialsState, (state: TakeoffItemDetails) => {
    const { ...itemDetail } = state
    return itemDetail as TakeoffItemDetails;
});

export const getIsItemDescriptionUniqueError = createSelector(
  getTakeoffItemDetialsState,
  (state: TakeoffItemDetailsState) => state.isItemDescriptionUniqueError
);

export const getItemDescription = createSelector(
  getTakeoffItemDetialsState,
  (state: TakeoffItemDetailsState) => state.itemDescription
);