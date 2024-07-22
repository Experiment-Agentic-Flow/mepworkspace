import { createSelector } from '@ngrx/store';
import { QuantityTakeoffManagerState } from './quantity-takeoff-manager.reducer';
import { QuantityTakeoffState, getQuantityTakeoffState } from '../quantity-takeoff.reducer';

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
  (state: QuantityTakeoffManagerState) => state.annotationtakeoffids
);

export const getCurrentGridState = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.currentGridState
);

export const getIsGridEdited = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.isGridEdited
);
