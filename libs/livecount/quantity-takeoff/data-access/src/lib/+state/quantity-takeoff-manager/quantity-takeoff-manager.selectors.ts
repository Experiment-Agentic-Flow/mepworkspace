import { createFeatureSelector, createSelector } from '@ngrx/store';
import { QuantityTakeoffManagerState } from './quantity-takeoff-manager.reducer';

export const QUANTITY_TAKEOFF_MANAGER_FEATURE_KEY = 'quantityTakeoffManager';

export const getQuantityTakeoffManagerState = createFeatureSelector<QuantityTakeoffManagerState>(
  QUANTITY_TAKEOFF_MANAGER_FEATURE_KEY
);

export const getSelectedRowItem = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.selectedRowTakeoffItem
);

export const getIsTakeoffItemDeleted = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.isTakeoffItemDeleted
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
  (state: QuantityTakeoffManagerState) => state.objects3DToBeHighlighted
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

export const getConnectModelsDataProcessed = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.connectModelsDataProcessed
);

export const getFieldsToProject = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.fieldsToProject
);
export const getIsElementResetting = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.isElementResetting
);

export const getIsQuantityTakeoffLoading = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.isQuantityTakeoffLoading
);
