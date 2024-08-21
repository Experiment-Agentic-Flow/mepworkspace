import { createSelector } from '@ngrx/store';
import { QuantityTakeoffManagerState } from './quantity-takeoff-manager.reducer';
import { QuantityTakeoffState, getQuantityTakeoffState } from '../quantity-takeoff.reducer';
import { highlight3DObjectsIdentifier } from '../../models/highlight-3D-objects-Identifier';
import { QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';

export const getQuantityTakeoffManagerState = createSelector(
  getQuantityTakeoffState,
  (state: QuantityTakeoffState) => state.quantityTakeoffManager
);

export const getSelectedRowItem = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.selectedRowTakeoffItem
);

export const getUpdatedItemType = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.updatedItemType
);

export const getTakeoffManagerLoaded = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.isTakeoffManagerLoaded
);
export const getIsTakeoffItemDeleted = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.annotationTakeoffIds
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
  (state: QuantityTakeoffManagerState, selectedRow: QuantityTakeoffItem) => <highlight3DObjectsIdentifier>{ 
    referenceId: selectedRow?.referenceId || null, 
    modelIndices: state.objects3DToBeHighlighted }
);
