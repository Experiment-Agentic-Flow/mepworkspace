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
  (state: QuantityTakeoffManagerState) => state.isTakeoffItemDeleted
);

export const getGridViews = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.gridViews
);

export const getSelectedViewId = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) =>  state.selectedViewId
)

export const getGridState = createSelector(getQuantityTakeoffManagerState, (state: QuantityTakeoffManagerState) =>
  state.gridViews.find((view) => view.id === state.selectedViewId)?.gridConfig
);

export const getGridViewsHasDefaultView = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) =>
    !!state.gridViews.find((view) => view.id === 'default' && view?.gridConfig?.filterPanel)
);

export const getCurrentGridState = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.currentGridState
);

export const getIsGridEdited = createSelector(
  getQuantityTakeoffManagerState,
  (state: QuantityTakeoffManagerState) => state.isGridEdited
);
