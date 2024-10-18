import { createReducer, on } from '@ngrx/store';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import { ColumnOptions, QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';

export interface QuantityTakeoffManagerState {
  selectedRowTakeoffItem: QuantityTakeoffItem;
  updatedItemType: string;
  isTakeoffManagerLoaded: boolean;
  currentGridState: any;
  isGridEdited: boolean;
  annotationTakeoffIds: string[];
  objects3DToBeHighlighted: number[];
  isQuantityRestored: boolean;
  columnOptions: ColumnOptions;
  isDrawingSelected: boolean;
}

export const initialTakeoffManagerState: QuantityTakeoffManagerState = {
  selectedRowTakeoffItem: undefined,
  updatedItemType: undefined,
  isTakeoffManagerLoaded: false,
  currentGridState: undefined,
  isGridEdited: false,
  annotationTakeoffIds: undefined,
  objects3DToBeHighlighted: undefined,
  isQuantityRestored: undefined,
  columnOptions: undefined,
  isDrawingSelected: undefined,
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
    objects3DToBeHighlighted: undefined,
  })),
  on(quantityTakeoffManagerAction.loadTakeoffManager, (state) => ({
    ...state,
    isTakeoffManagerLoaded: false,
  })),
  on(quantityTakeoffManagerAction.resetIsTakeoffManagerLoaded, (state) => ({
    ...state,
    isTakeoffManagerLoaded: false,
    annotationTakeoffIds: undefined,
  })),
  on(quantityTakeoffManagerAction.itemDeleteSuccess, (state, action) => ({
    ...state,
    annotationTakeoffIds: action.annotationTakeoffIds,
  })),
  on(quantityTakeoffManagerAction.itemDeleteFailed, (state) => ({
    ...state,
    annotationTakeoffIds: undefined,
  })),
  on(quantityTakeoffManagerAction.setCurrentGridState, (state, action) => ({
    ...state,
    currentGridState: action.gridState,
  })),
  on(quantityTakeoffManagerAction.setGridEdited, (state, action) => ({
    ...state,
    isGridEdited: action.edited,
  })),
  on(quantityTakeoffManagerAction.set3DObjectsToHighlight, (state, action) => ({
    ...state,
    objects3DToBeHighlighted: action.value,
  })),
  on(quantityTakeoffManagerAction.clear3DObjectsToHighlight, (state) => ({
    ...state,
    objects3DToBeHighlighted: undefined,
  })),
  on(quantityTakeoffManagerAction.restoreQuantity, (state) => ({
    ...state,
    isQuantityRestored: undefined,
  })),
  on(quantityTakeoffManagerAction.restoreQuantitySuccess, (state, action) => ({
    ...state,
    isQuantityRestored: action.restoreStatus,
  })),
  on(quantityTakeoffManagerAction.loadColumnOptions, (state) => ({
    ...state,
    columnOptions: undefined,
  })),
  on(quantityTakeoffManagerAction.columnOptionsLoaded, (state, action) => ({
    ...state,
    columnOptions: action.columnOptions,
  })),
  on(quantityTakeoffManagerAction.setDrawingSelected, (state, action) => ({
    ...state,
    isDrawingSelected: action.drawingSelected,
  })),
  on(quantityTakeoffManagerAction.clearDrawingSelected, (state) => ({
    ...state,
    isDrawingSelected: undefined,
  }))
);
