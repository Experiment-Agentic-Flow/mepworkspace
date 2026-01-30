import { createReducer, on } from '@ngrx/store';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import { PropertyResetRequest, QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ConnectFileItem } from '../../models/connect-file-data.interface';
import { Objects3DIdentifier } from '../../models/objects-3D-Identifier';

export interface QuantityTakeoffManagerState {
  selectedRowTakeoffItem: QuantityTakeoffItem;
  isTakeoffManagerLoaded: boolean;
  currentGridState: any;
  isGridEdited: boolean;
  objects3DToBeHighlighted: Objects3DIdentifier;
  propertyCellDataToReset: PropertyResetRequest;
  isPropertyChangesetRemoved: boolean;
  isTakeoffItemDeleted: boolean;
  isDrawingSelected: boolean;
  show3DView: boolean;
  connectModelsDataProcessed: boolean;
  isElementResetting: boolean; 
  fieldsToProject?: (keyof ConnectFileItem)[];
  isQuantityTakeoffLoading: boolean;
}

export const initialTakeoffManagerState: QuantityTakeoffManagerState = {
  selectedRowTakeoffItem: undefined,
  isTakeoffManagerLoaded: false,
  currentGridState: undefined,
  isGridEdited: false,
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
};

export const quantityTakeoffManagerReducer = createReducer<QuantityTakeoffManagerState>(
  initialTakeoffManagerState,
  on(quantityTakeoffManagerAction.rowSelected, (state, action) => ({
    ...state,
    selectedRowTakeoffItem: action.value,
  })),
  on(quantityTakeoffManagerAction.clearRowSelection, (state) => ({
    ...state,
    selectedRowTakeoffItem: undefined,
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
  on(quantityTakeoffManagerAction.itemDelete, (state) => ({
    ...state,
    isQuantityTakeoffLoading: true,
  })),
  on(quantityTakeoffManagerAction.deleteManualTakeoff, (state) => ({
    ...state,
    isQuantityTakeoffLoading: true,
  })),
  on(quantityTakeoffManagerAction.takeoffEntryDeleteSuccess, (state) => ({
    ...state,
    isTakeoffItemDeleted: true,
    isQuantityTakeoffLoading: false,
  })),
  on(quantityTakeoffManagerAction.takeoffEntryDeleteFailure, (state) => ({
    ...state,
    isTakeoffItemDeleted: false,
    isQuantityTakeoffLoading: false,
  })),
  on(quantityTakeoffManagerAction.resetIsTakeoffItemDeleted, (state) => ({
    ...state,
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
  on(quantityTakeoffManagerAction.setPropertyChangesetRemovalSuccess, (state) => ({
    ...state,
    propertyCellDataToReset: undefined,
    isPropertyChangesetRemoved: true,
  })),
  on(quantityTakeoffManagerAction.setPropertyChangesetRemovalFailure, (state) => ({
    ...state,
    propertyCellDataToReset: undefined,
    isPropertyChangesetRemoved: false,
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
