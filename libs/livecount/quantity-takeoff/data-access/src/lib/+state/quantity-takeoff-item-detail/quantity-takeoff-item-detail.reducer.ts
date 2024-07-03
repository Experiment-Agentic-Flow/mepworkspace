import { createReducer, on } from '@ngrx/store';
import * as quantityTakeoffItemDetailAction from './quantity-takeoff-item-detail.actions';

export interface QuantityTakeoffItemDetailsState {
  itemDescription: string;
  itemType: string;
  referenceId: string;
  jobModelId: string;
  parentId: string;
}

export const initialDetailState: QuantityTakeoffItemDetailsState = {
  itemDescription: undefined,
  itemType: undefined,
  referenceId: undefined,
  jobModelId: undefined,
  parentId: undefined,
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
    jobModelId: action.jobModelId,
  })),
  on(quantityTakeoffItemDetailAction.updateParentId, (state, action) => ({
    ...state,
    parentId: action.parentId,
  }))
);
