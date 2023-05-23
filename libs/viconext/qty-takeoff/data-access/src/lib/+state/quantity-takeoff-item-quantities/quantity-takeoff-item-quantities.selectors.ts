import { createSelector } from '@ngrx/store';
import { QuantityTakeoffState, getQuantityTakeoffState } from '../quantity-takeoff.reducer';
import { QuantityTakeoffItemQuantitiesState } from './quantity-takeoff-item-quantities.reducer';
import { QuantityTakeoffItemQuantities } from '@hcworkspace/viconext/qty-takeoff/model';

export const getQuantityTakeoffItemQuantitiesState = createSelector(
  getQuantityTakeoffState,
  (state: QuantityTakeoffState) => state.qunatityTakeoffItemQuantities
);

export const getQuantityTakeoffItemDetails = createSelector(getQuantityTakeoffItemQuantitiesState, (state: QuantityTakeoffItemQuantities) => {
    const { ...itemQuantities } = state
    return itemQuantities as QuantityTakeoffItemQuantities;
});

export const getIsItemQuantitiesCount = createSelector(
  getQuantityTakeoffItemQuantitiesState,
  (state: QuantityTakeoffItemQuantitiesState) => state.count
);

export const getIsItemQuantitiesWidth = createSelector(
  getQuantityTakeoffItemQuantitiesState,
  (state: QuantityTakeoffItemQuantitiesState) => state.width
);

export const getIsItemQuantitiesHeight = createSelector(
  getQuantityTakeoffItemQuantitiesState,
  (state: QuantityTakeoffItemQuantitiesState) => state.height
);

export const getIsItemQuantitiesPerimeter = createSelector(
  getQuantityTakeoffItemQuantitiesState,
  (state: QuantityTakeoffItemQuantitiesState) => state.perimeter
);

export const getIsItemQuantitiesElementSurfaceArea = createSelector(
  getQuantityTakeoffItemQuantitiesState,
  (state: QuantityTakeoffItemQuantitiesState) => state.elementSurfaceArea
);