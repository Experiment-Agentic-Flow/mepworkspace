import { createSelector } from '@ngrx/store';
import { QuantityTakeoffState, getQuantityTakeoffState } from '../quantity-takeoff.reducer';
import { QuantityTakeoffItemQuantitiesState } from './quantity-takeoff-item-quantities.reducer';
import { QuantityTakeoffItemQuantities } from '@hcworkspace/livecount/quantity-takeoff/model';

export const getQuantityTakeoffItemQuantitiesState = createSelector(
  getQuantityTakeoffState,
  (state: QuantityTakeoffState) => state.quantityTakeoffItemQuantities
);

export const getQuantityTakeoffItemQuantities = createSelector(getQuantityTakeoffItemQuantitiesState, (state: QuantityTakeoffItemQuantities) => {
    const { ...itemQuantities } = state
    return itemQuantities as QuantityTakeoffItemQuantities;
});

export const getItemQuantitiesCount = createSelector(
  getQuantityTakeoffItemQuantitiesState,
  (state: QuantityTakeoffItemQuantitiesState) => state.count
);

export const getItemQuantitiesWidth = createSelector(
  getQuantityTakeoffItemQuantitiesState,
  (state: QuantityTakeoffItemQuantitiesState) => state.width
);

export const getItemQuantitiesHeight = createSelector(
  getQuantityTakeoffItemQuantitiesState,
  (state: QuantityTakeoffItemQuantitiesState) => state.height
);

export const getItemQuantitiesPerimeter = createSelector(
  getQuantityTakeoffItemQuantitiesState,
  (state: QuantityTakeoffItemQuantitiesState) => state.perimeter
);

export const getItemQuantitiesElementSurfaceArea = createSelector(
  getQuantityTakeoffItemQuantitiesState,
  (state: QuantityTakeoffItemQuantitiesState) => state.elementSurfaceArea
);

export const activeQuantityChanged = createSelector(
  getQuantityTakeoffItemQuantitiesState,
  (state: QuantityTakeoffItemQuantitiesState) => state.activeQuantity
);

export const getInActiveQuantityName = createSelector(
  getQuantityTakeoffItemQuantitiesState,
  (state: QuantityTakeoffItemQuantitiesState) => state.inActiveQuantityName
)