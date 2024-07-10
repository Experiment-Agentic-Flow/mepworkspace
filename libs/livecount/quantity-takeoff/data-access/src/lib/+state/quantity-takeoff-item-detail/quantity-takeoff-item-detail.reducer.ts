import { createReducer, on } from '@ngrx/store';
import * as quantityTakeoffItemDetailAction from './quantity-takeoff-item-detail.actions';

export interface QuantityTakeoffItemDetailsState {
  itemDescription: string;
  itemType: string;
  referenceId: string;
  instanceId: string;
}

export const initialDetailState: QuantityTakeoffItemDetailsState = {
  itemDescription: undefined,
  itemType: undefined,
  referenceId: undefined,
  instanceId: undefined,
};

export const quantityTakeoffItemDetailReducer = createReducer<QuantityTakeoffItemDetailsState>(
  initialDetailState,
  on(quantityTakeoffItemDetailAction.quantityTakeoffItemDescriptionUpdated, (state, action) => ({
    ...state,
    itemDescription: action.value,
  })),
  on(quantityTakeoffItemDetailAction.quantityTakeoffItemTypeUpdated, (state, action) => ({
    ...state,
    itemType: action.value,
  })),
  on(quantityTakeoffItemDetailAction.clearItemDetails, () => ({
    ...initialDetailState,
  })),
  on(quantityTakeoffItemDetailAction.updateQuantityTakeoffItemFileIds, (state, action) => ({
    ...state,
    referenceId: action.referenceId,
    instanceId: action.instanceId,
  }))
);
