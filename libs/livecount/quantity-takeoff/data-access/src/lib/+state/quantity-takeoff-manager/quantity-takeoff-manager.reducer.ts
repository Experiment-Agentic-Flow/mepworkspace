import { createFeatureSelector, createReducer, on } from '@ngrx/store';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import { QuantityTakeoffItem, QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

export interface QuantityTakeoffManagerState {
  selectedRowTakeoffItem: QuantityTakeoffItem;
  updatedItemType: QuantityTakeoffItemType;
  isTakeoffManagerLoaded: boolean;
}

export const initialTakeoffManagerState: QuantityTakeoffManagerState = {
  selectedRowTakeoffItem: undefined,
  updatedItemType: undefined,
  isTakeoffManagerLoaded: false,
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
  })),
  on(quantityTakeoffManagerAction.takeoffManagerLoadedSuccess, (state) => ({
    ...state,
    isTakeoffManagerLoaded: true,
  })),
  on(quantityTakeoffManagerAction.resetIsTakeoffManagerLoaded, (state) => ({
    ...state,
    isTakeoffManagerLoaded: false,
  })),
);