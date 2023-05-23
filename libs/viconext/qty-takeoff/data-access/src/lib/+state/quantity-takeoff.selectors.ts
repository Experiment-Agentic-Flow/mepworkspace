import { createFeatureSelector, createSelector } from '@ngrx/store';
import { QUANTITY_TAKEOFF_FEATURE_KEY, QuantityTakeoffState } from './quantity-takeoff.reducer';
import { QuantityTakeoffItem } from '@hcworkspace/viconext/qty-takeoff/model';

export const getQuantityTakeoffState = createFeatureSelector<QuantityTakeoffState>(QUANTITY_TAKEOFF_FEATURE_KEY);

export const getQuantityTakeoffIdState = createSelector(getQuantityTakeoffState, (state: QuantityTakeoffState) => state.id.value);

export const getQuantityTakeoff = createSelector(getQuantityTakeoffState, (state: QuantityTakeoffState) => {
  return {
    id: state.id.value,
    ...state.quantityTakeoffItemDetails,
    ...state.qunatityTakeoffItemQuantities
  } as QuantityTakeoffItem;
});
