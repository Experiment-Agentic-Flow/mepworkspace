import { createReducer, on } from '@ngrx/store';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import { PropertyResetRequest, QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ConnectFileItem } from '../../models/connect-file-data.interface';

export interface QuantityTakeoffManagerState {
  selectedRowTakeoffItem: QuantityTakeoffItem;
  isTakeoffManagerLoaded: boolean;
  currentGridState: any;
  isGridEdited: boolean;
  quantityTakeoffIdsForDeletion: string[];
  objects3DToBeHighlighted: number[];
  propertyCellDataToReset: PropertyResetRequest;
  isPropertyChangesetRemoved: boolean;
  isTakeoffItemDeleted: boolean;
  isDrawingSelected: boolean;
  show3DView: boolean;
  connectModelsDataProcessed: boolean;
  isElementResetting: boolean; 
  fieldsToProject?: (keyof ConnectFileItem)[];
  isQuantityTakeoffLoading: boolean;
  addManualElementToItem?: { parentData: QuantityTakeoffItem } | null;
}

export const initialTakeoffManagerState: QuantityTakeoffManagerState = {
  selectedRowTakeoffItem: undefined,
  isTakeoffManagerLoaded: false,
  currentGridState: undefined,
  isGridEdited: false,
  quantityTakeoffIdsForDeletion: undefined,
  objects3DToBeHighlighted: undefined,
  propertyCellDataToReset: undefined,
  isPropertyChangesetRemoved: undefined,
  isTakeoffItemDeleted: undefined,
  isDrawingSelected: false,
  show3DView: true,
  connectModelsDataProcessed: false,
  isElementResetting: false,
  fieldsToProject: undefined,
  isQuantityTakeoffLoading: false,
  addManualElementToItem: null,
};

export const quantityTakeoffManagerReducer = createReducer<QuantityTakeoffManagerState>(
  initialTakeoffManagerState,
  on(quantityTakeoffManagerAction.addManualElementToItem, (state, { parentData }) => ({
    ...state,
    addManualElementToItem: { parentData },
  })),
  on(quantityTakeoffManagerAction.rowSelected, (state, action) => ({
    ...state,
    selectedRowTakeoffItem: action.value,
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
  })),
  on(quantityTakeoffManagerAction.itemDeleteSuccess, (state, action) => ({
    ...state,
    quantityTakeoffIdsForDeletion: action.quantityTakeoffIds,
    isTakeoffItemDeleted: true,
  })),
  on(quantityTakeoffManagerAction.itemDeleteFailed, (state) => ({
    ...state,
    quantityTakeoffIdsForDeletion: undefined,
    isTakeoffItemDeleted: undefined,
  })),
  on(quantityTakeoffManagerAction.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted, (state) => ({
    ...state,
    quantityTakeoffIdsForDeletion: undefined,
    isTakeoffItemDeleted: undefined,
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
  on(quantityTakeoffManagerAction.resetProperty, (state, action) => {
    const isElementResetting= !!action.propertyResetRequest.takeoffData.parentId;
    return {
      ...state,
      propertyCellDataToReset: action.propertyResetRequest,
      isPropertyChangesetRemoved: undefined,
      isElementResetting: isElementResetting,
    };
  }),
  on(quantityTakeoffManagerAction.setPropertyChangesetRemovalResult, (state, action) => ({
    ...state,
    propertyCellDataToReset: undefined,
    isPropertyChangesetRemoved: action.isSuccess,
  })),
  on(quantityTakeoffManagerAction.setDrawingSelected, (state, action) => ({
    ...state,
    isDrawingSelected: action.drawingSelected,
  })),
  on(quantityTakeoffManagerAction.clearDrawingSelected, (state) => ({
    ...state,
    isDrawingSelected: false,
  })),
  on(quantityTakeoffManagerAction.set3DView, (state, action) => ({
    ...state,
    show3DView: action.value,
  })),
  on(quantityTakeoffManagerAction.downloadConnectModels, (state) => ({
    ...state,
    connectModelsDataProcessed: false,
    isQuantityTakeoffLoading: true,
  })),
  on(quantityTakeoffManagerAction.downloadConnectModelsFailure, (state) => ({
    ...state,
    isQuantityTakeoffLoading: false,
  })),
  on(quantityTakeoffManagerAction.processConnectModelsDataSuccess, (state, action) => ({
    ...state,
    connectModelsDataProcessed: action.result,
    isQuantityTakeoffLoading: false,
  })),
  on(quantityTakeoffManagerAction.processConnectModelsDataFailure, (state) => ({
    ...state,
    connectModelsDataProcessed: false,
    isQuantityTakeoffLoading: false,
  })),
  on(quantityTakeoffManagerAction.processModelUpdates, (state) => ({
    ...state,
    connectModelsDataProcessed: false,
  })),
  on(quantityTakeoffManagerAction.setFieldsToProject, (state, action) => ({
    ...state,
    fieldsToProject: action.value,
  })),
  on(quantityTakeoffManagerAction.elementResetCompleted, (state) => ({
    ...state,
    isElementResetting: false,
  }))
);
