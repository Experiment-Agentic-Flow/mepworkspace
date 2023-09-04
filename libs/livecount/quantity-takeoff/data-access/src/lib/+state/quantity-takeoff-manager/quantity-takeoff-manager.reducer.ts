import { createFeatureSelector, createReducer, on } from '@ngrx/store';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import { QuantityTakeoffItem, View } from '@hcworkspace/livecount/quantity-takeoff/model';
import cloneDeep from 'lodash/cloneDeep';

export interface QuantityTakeoffManagerState {
  selectedRowTakeoffItem: QuantityTakeoffItem;
  updatedItemType: string;
  isTakeoffManagerLoaded: boolean;
  isTakeoffItemDeleted: boolean;
  gridViews: any;
  selectedView: View;
  currentGridState: any;
}

export const initialTakeoffManagerState: QuantityTakeoffManagerState = {
  selectedRowTakeoffItem: undefined,
  updatedItemType: undefined,
  isTakeoffManagerLoaded: false,
  isTakeoffItemDeleted: undefined,
  gridViews: [],
  selectedView: undefined,
  currentGridState: undefined,
};

export const quantityTakeoffManagerReducer = createReducer<QuantityTakeoffManagerState>(
  initialTakeoffManagerState,
  on(quantityTakeoffManagerAction.rowSelected, (state, action) => ({
    ...state,
    selectedRowTakeoffItem: action.value,
  })),
  on(quantityTakeoffManagerAction.itemTypeUpdated, (state, action) => ({
    ...state,
    updatedItemType: action.value,
  })),
  on(quantityTakeoffManagerAction.clearItemType, (state) => ({
    ...state,
    updatedItemType: undefined,
  })),
  on(quantityTakeoffManagerAction.takeoffManagerLoadedSuccess, (state) => ({
    ...state,
    isTakeoffManagerLoaded: true,
  })),
  on(quantityTakeoffManagerAction.loadTakeoffManager, (state) => ({
    ...state,
    isTakeoffManagerLoaded: false,
  })),
  on(quantityTakeoffManagerAction.resetIsTakeoffManagerLoaded, (state) => ({
    ...state,
    isTakeoffManagerLoaded: false,
    isTakeoffItemDeleted: false,
  })),
  on(quantityTakeoffManagerAction.itemDeleteSuccess, (state) => ({
    ...state,
    isTakeoffItemDeleted: true,
  })),
  on(quantityTakeoffManagerAction.itemDeleteFailed, (state) => ({
    ...state,
    isTakeoffItemDeleted: false,
  })),
  on(quantityTakeoffManagerAction.generateDefaultView, (state, action) => {
    const gridViews = cloneDeep(state.gridViews);
    const defaultView = state.selectedView;
    const indexOfGridView = gridViews.findIndex((v) => v.id === defaultView.id);

    if (indexOfGridView < 0) {
      gridViews.push(defaultView);
    } else {
      gridViews[indexOfGridView] = { ...defaultView, gridConfig: action.gridState };
    }

    return {
      ...state,
      gridViews
    };
  }),
  on(quantityTakeoffManagerAction.setSelectedView, (state, action) => ({
    ...state,
    selectedView: action.view
  })),
  on(quantityTakeoffManagerAction.setCurrentGridState, (state, action) => ({
    ...state,
    currentGridState: action.gridState
  })),
);
