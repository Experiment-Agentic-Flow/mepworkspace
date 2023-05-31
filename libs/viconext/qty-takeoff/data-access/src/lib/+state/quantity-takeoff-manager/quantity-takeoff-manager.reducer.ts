import { createFeatureSelector, createReducer, on } from '@ngrx/store';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import { QuantityTakeoffItem } from '@hcworkspace/viconext/qty-takeoff/model';

export interface QuantityTakeoffManagerState {
  selectedRowTakeoffItem: QuantityTakeoffItem;
  updatedItemType: string;
}

export const initialTakeoffManagerState: QuantityTakeoffManagerState = {
  selectedRowTakeoffItem: undefined,
  updatedItemType: undefined
};

export const quantityTakeoffManagerReducer = createReducer<QuantityTakeoffManagerState>(
  initialTakeoffManagerState,
  on(quantityTakeoffManagerAction.rowSelected, (state, action) => ({
    ...state,
    selectedRowTakeoffItem: action.value
  })),
  on(quantityTakeoffManagerAction.itemTypeUpdated, (state, action) => ({
    ...state,
    updatedItemType: action.value
  })),
  on(quantityTakeoffManagerAction.clearItemType, (state) => ({
    ...state,
    updatedItemType: undefined
  }))
);