import { createFeatureSelector, createSelector } from '@ngrx/store';
import { QUANTITY_TAKEOFF_FEATURE_KEY, QuantityTakeoffState } from './quantity-takeoff.reducer';
import { QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';

export const getQuantityTakeoffState = createFeatureSelector<QuantityTakeoffState>(QUANTITY_TAKEOFF_FEATURE_KEY);

export const getQuantityTakeoffIdState = createSelector(
  getQuantityTakeoffState,
  (state: QuantityTakeoffState) => state.id.value
);
export const getPanelState = createSelector(
  getQuantityTakeoffState,
  (state: QuantityTakeoffState) => state.quantityTakeoffPanel.isQuantityTakeoffPanelOpen
);
export const getQuantityTakeoff = createSelector(getQuantityTakeoffState, (state: QuantityTakeoffState) => {
  return {
    id: state.id.value,
    itemDescription: state.quantityTakeoffItemDetails.itemDescription,
    itemType: state.quantityTakeoffItemDetails.itemType,
    parentId: state.quantityTakeoffItemDetails.parentId,
    referenceId: state.quantityTakeoffItemDetails.referenceId,
    instanceId: state.quantityTakeoffItemDetails.instanceId,
    ...state.quantityTakeoffItemQuantities,
    estimateId: undefined,
    origin: undefined
  } as QuantityTakeoffItem;
});
