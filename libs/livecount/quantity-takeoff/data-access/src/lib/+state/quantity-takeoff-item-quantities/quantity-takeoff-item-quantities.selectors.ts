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

export const getActiveQuantity = createSelector(
  getQuantityTakeoffItemQuantitiesState,
  (state: QuantityTakeoffItemQuantitiesState) => state.activeQuantity
);

export const getInActiveQuantityName = createSelector(
  getQuantityTakeoffItemQuantitiesState,
  (state: QuantityTakeoffItemQuantitiesState) => state.inActiveQuantityName
)

export const getAnnotationGroups = createSelector(
  getQuantityTakeoffItemQuantitiesState,
  (state: QuantityTakeoffItemQuantitiesState) => state.annotationGroups
);