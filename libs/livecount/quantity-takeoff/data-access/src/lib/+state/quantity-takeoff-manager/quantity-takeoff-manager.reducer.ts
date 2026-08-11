import { createReducer, on } from '@ngrx/store';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import * as mergePropertiesAction from '../merge-properties/merge-properties.actions';
import { QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ConnectFileItem } from '../../models/connect-file-data.interface';
import { Objects3DIdentifier } from '../../models/objects-3D-Identifier';

export interface QuantityTakeoffManagerState {
  currentGridState: any;
  objects3DIdentifiers: Array<Objects3DIdentifier>;
  isDrawingSelected: boolean;
  show3DView: boolean;
  connectModelsDataProcessed: boolean;
  fieldsToProject?: (keyof ConnectFileItem)[];
  isQuantityTakeoffLoading: boolean;
  selectedRows: Array<QuantityTakeoffItem>;
}

export const initialTakeoffManagerState: QuantityTakeoffManagerState = {
  currentGridState: undefined,
  objects3DIdentifiers: [],
  isDrawingSelected: false,
  show3DView: true,
  connectModelsDataProcessed: false,
  fieldsToProject: undefined,
  isQuantityTakeoffLoading: false,
  selectedRows: [],
};

export const quantityTakeoffManagerReducer = createReducer<QuantityTakeoffManagerState>(
  initialTakeoffManagerState,
  on(quantityTakeoffManagerAction.setCurrentGridState, (state, action) => ({
    ...state,
    currentGridState: action.gridState,
  })),
  on(quantityTakeoffManagerAction.setObjects3DIdentifiers, (state, action) => ({
    ...state,
    objects3DIdentifiers: action.identifiers,
  })),
  on(quantityTakeoffManagerAction.clearObjects3DIdentifiers, (state) => ({
    ...state,
    objects3DIdentifiers: [],
  })),
  on(quantityTakeoffManagerAction.resetProperty, (state) => ({ ...state })),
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
  on(quantityTakeoffManagerAction.loadQuantityTakeoffData, (state) => ({
    ...state,
    connectModelsDataProcessed: false,
    isQuantityTakeoffLoading: true,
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
  on(quantityTakeoffManagerAction.rowsSelected, (state, action) => {
    // Normalize parentId to null so rows without an explicit parentId (e.g. manually
    // added items) are still recognized as belonging to the same bucket as action.parentId,
    // preventing stale duplicates from accumulating across selection changes.
    const selectedRows = state.selectedRows.filter((row) => (row.parentId ?? null) !== (action.parentId ?? null));
    selectedRows.push(...action.items);

    return {
      ...state,
      selectedRows,
    };
  }),
  on(quantityTakeoffManagerAction.clearRowsSelection, (state) => ({
    ...state,
    selectedRows: [],
    objects3DIdentifiers: [],
  })),
  on(quantityTakeoffManagerAction.deleteTakeoffEntries, (state) => ({
    ...state,
    isQuantityTakeoffLoading: true,
  })),
  on(quantityTakeoffManagerAction.deleteTakeoffEntriesSuccess, (state) => ({
    ...state,
    isQuantityTakeoffLoading: false,
  })),
  on(quantityTakeoffManagerAction.deleteTakeoffEntriesFailure, (state) => ({
    ...state,
    isQuantityTakeoffLoading: false,
  })),
  on(mergePropertiesAction.saveMergedProperty, (state) => ({
    ...state,
    isQuantityTakeoffLoading: true,
  })),
  on(mergePropertiesAction.saveMergedPropertySuccess, (state) => ({
    ...state,
    isQuantityTakeoffLoading: false,
  })),
  on(mergePropertiesAction.saveMergedPropertyFailure, (state) => ({
    ...state,
    isQuantityTakeoffLoading: false,
  })),
  on(mergePropertiesAction.checkMergePropertyConflicts, (state) => ({
    ...state,
    isQuantityTakeoffLoading: true,
  })),
  on(mergePropertiesAction.checkMergePropertyConflictsSuccess, (state) => ({
    ...state,
    isQuantityTakeoffLoading: false,
  })),
  on(mergePropertiesAction.checkMergePropertyConflictsFailure, (state) => ({
    ...state,
    isQuantityTakeoffLoading: false,
  })),
  on(quantityTakeoffManagerAction.mergeTakeoffItems, (state) => ({
    ...state,
    isQuantityTakeoffLoading: true,
  })),
  on(quantityTakeoffManagerAction.mergeTakeoffItemsSuccess, (state) => ({
    ...state,
    isQuantityTakeoffLoading: false,
  })),
  on(quantityTakeoffManagerAction.mergeTakeoffItemsFailure, (state) => ({
    ...state,
    isQuantityTakeoffLoading: false,
  }))
);
