import { createSelector } from '@ngrx/store';
import { QuantityTakeoffManagerState } from './quantity-takeoff-manager.reducer';
import { QuantityTakeoffState, getQuantityTakeoffState } from '../quantity-takeoff.reducer';
import { Objects3DIdentifier } from '../../models/objects-3D-Identifier';
import { QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';

export const getQuantityTakeoffManagerState = createSelector(
  getQuantityTakeoffState,
  (state: QuantityTakeoffState) => state.quantityTakeoffManager
);

export const getSelectedRowItem = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.selectedRowTakeoffItem
);

export const getTakeoffManagerLoaded = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.isTakeoffManagerLoaded
);

export const getIsTakeoffItemDeleted = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.isTakeoffItemDeleted
);

export const getQuantityTakeoffIdsForDeletion = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.quantityTakeoffIdsForDeletion
);

export const getCurrentGridState = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.currentGridState
);

export const getIsGridEdited = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.isGridEdited
);

export const getObjects3DToHighlight = createSelector(
  getQuantityTakeoffManagerState,
  getSelectedRowItem,
  (state: QuantityTakeoffManagerState, selectedRow: QuantityTakeoffItem) =>
    <Objects3DIdentifier>{
      referenceId: selectedRow?.referenceId || null,
      modelIndices: state.objects3DToBeHighlighted,
    }
);

export const getPropertyCellDataToReset = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.propertyCellDataToReset
);

export const getPropertyChangesetRemovalResult = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.isPropertyChangesetRemoved
);

export const getDrawingSelection = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.isDrawingSelected
);

export const select3DView = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.show3DView
);

export const getConnectModelsDataDownloaded = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.connectModelsDataDownloaded
);

export const getConnectModelsDataProcessed = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.connectModelsDataProcessed
);

export const getFieldsToProject = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.fieldsToProject
);
export const getIsElementResetCompleted = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.isElementResetCompleted
);

export const getIsModelDataLoading = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => !state.connectModelsDataProcessed || !state.connectModelsDataDownloaded
);