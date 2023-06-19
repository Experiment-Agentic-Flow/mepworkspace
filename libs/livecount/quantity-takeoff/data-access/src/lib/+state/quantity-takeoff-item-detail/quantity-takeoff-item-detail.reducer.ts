import { createReducer, on } from '@ngrx/store';
import * as quantityTakeoffItemDetailAction from './quantity-takeoff-item-detail.actions';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

export interface QuantityTakeoffItemDetailsState {
  itemDescription: string;
  itemType: QuantityTakeoffItemType;
  isItemDescriptionUniqueError: boolean;
 }

export const initialDetailState: QuantityTakeoffItemDetailsState = {
  itemDescription: undefined,
  itemType: undefined,
  isItemDescriptionUniqueError: false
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
  on(quantityTakeoffItemDetailAction.setIsItemDescriptionUniqueError, (state, action) => ({
    ...state,
    isItemDescriptionUniqueError: action.isError
  })),
  on(quantityTakeoffItemDetailAction.clearItemDetails, (state, action) => ({
    ...state,
    ...initialDetailState
  })),
);