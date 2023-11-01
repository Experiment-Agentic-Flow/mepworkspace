import { createReducer, on } from '@ngrx/store';
import * as quantityTakeoffItemDetailAction from './quantity-takeoff-item-detail.actions';

export interface QuantityTakeoffItemDetailsState {
  itemDescription: string;
  itemType: string;
 }

export const initialDetailState: QuantityTakeoffItemDetailsState = {
  itemDescription: undefined,
  itemType: undefined,
};

export const quantityTakeoffItemDetailReducer = createReducer<QuantityTakeoffItemDetailsState>(
  initialDetailState,
  on(quantityTakeoffItemDetailAction.quantityTakeoffItemDescriptionUpdated, (state, action) => ({
    ...state,
    itemDescription: action.value
  })),
  on(quantityTakeoffItemDetailAction.quantityTakeoffItemTypeUpdated, (state, action) => ({
    ...state,
    itemType: action.value
  })),
  on(quantityTakeoffItemDetailAction.clearItemDetails, () => ({
    ...initialDetailState
  })),
);