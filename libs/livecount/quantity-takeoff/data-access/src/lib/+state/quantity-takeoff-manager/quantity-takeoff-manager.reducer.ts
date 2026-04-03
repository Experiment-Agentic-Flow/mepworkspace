import { createReducer, on } from '@ngrx/store';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import { PropertyResetRequest, QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ConnectFileItem } from '../../models/connect-file-data.interface';
import { Objects3DIdentifier } from '../../models/objects-3D-Identifier';

export interface QuantityTakeoffManagerState {
  currentGridState: any;
  isGridEdited: boolean;
  objects3DIdentifiers: Array<Objects3DIdentifier>;
  propertyCellDataToReset: PropertyResetRequest;
  isPropertyChangesetRemoved: boolean;
  isTakeoffItemDeleted: boolean;
  isDrawingSelected: boolean;
  show3DView: boolean;
  connectModelsDataProcessed: boolean;
  isElementResetting: boolean;
  fieldsToProject?: (keyof ConnectFileItem)[];
  isQuantityTakeoffLoading: boolean;
  selectedRows: Array<QuantityTakeoffItem>;
}

export const initialTakeoffManagerState: QuantityTakeoffManagerState = {
  currentGridState: undefined,
  isGridEdited: false,
  objects3DIdentifiers: [],
  propertyCellDataToReset: undefined,
  isPropertyChangesetRemoved: undefined,
  isTakeoffItemDeleted: undefined,
  isDrawingSelected: false,
  show3DView: true,
  connectModelsDataProcessed: false,
  isElementResetting: false,
  fieldsToProject: undefined,
  isQuantityTakeoffLoading: false,
  selectedRows: [],
};

export const quantityTakeoffManagerReducer = createReducer<QuantityTakeoffManagerState>(
  initialTakeoffManagerState,
  on(quantityTakeoffManagerAction.deleteTakeoffEntry, (state) => ({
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
  on(quantityTakeoffManagerAction.setObjects3DIdentifiers, (state, action) => ({
    ...state,
    objects3DIdentifiers: action.identifiers,
  })),
  on(quantityTakeoffManagerAction.clearObjects3DIdentifiers, (state) => ({
    ...state,
    objects3DIdentifiers: [],
  })),
  on(quantityTakeoffManagerAction.resetProperty, (state, action) => {
    const isElementResetting = !!action.propertyResetRequest.takeoffData.parentId;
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
  })),
  on(quantityTakeoffManagerAction.rowsSelected, (state, action) => {
    let selectedRows = [];

    if (action.multiselectEnabled) {
      // Preserve selections from other parents, replace only the current parent's selections
      selectedRows = state.selectedRows.filter((row) => row.parentId !== action.parentId);
      selectedRows.push(...action.items);
    } else {
      // Single-select mode: discard all previous selections
      selectedRows = action.items;
    }

    return {
      ...state,
      selectedRows,
    };
  }),
  on(quantityTakeoffManagerAction.clearRowsSelection, (state) => ({
    ...state,
    selectedRows: [],
    objects3DIdentifiers: []
  }))
);
