import { createFeatureSelector, createSelector } from '@ngrx/store';
import { QuantityTakeoffManagerState } from './quantity-takeoff-manager.reducer';

export const QUANTITY_TAKEOFF_MANAGER_FEATURE_KEY = 'quantityTakeoffManager';

export const getQuantityTakeoffManagerState = createFeatureSelector<QuantityTakeoffManagerState>(
  QUANTITY_TAKEOFF_MANAGER_FEATURE_KEY
);

export const getCurrentGridState = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.currentGridState
);

export const getObjects3DIdentifiers = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.objects3DIdentifiers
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

export const getIsQuantityTakeoffLoading = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.isQuantityTakeoffLoading
);

export const getSelectedRows = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.selectedRows
);
