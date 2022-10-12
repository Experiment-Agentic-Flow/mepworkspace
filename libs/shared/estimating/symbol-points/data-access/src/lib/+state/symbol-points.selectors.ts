import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SYMBOL_POINTS_FEATURE_KEY, SymbolPointsState, SymbolPointsPartialState } from './symbol-points.reducer';

export const getSymbolPointsState = createFeatureSelector<SymbolPointsPartialState, SymbolPointsState>(
  SYMBOL_POINTS_FEATURE_KEY
);

export const getSymbolPoints = createSelector(getSymbolPointsState, (state) => state.symbolPoints);
export const getSymbolPointsLoaded = createSelector(getSymbolPointsState, (state) => state.loaded);

export const getSelectedSymbolPointIds = createSelector(getSymbolPointsState, (state) => state.selectedSymbolPointIds);
export const getSelectedSymbolPointIdsStatus = createSelector(
  getSymbolPointsState,
  (state) => state.loadedSelectedSymbolPointIds
);

export const updatedSymbolPointIds = createSelector(getSymbolPointsState, (state) => state.selectedSymbolPointIds);
export const updatedSymbolPointIdsStatus = createSelector(
  getSymbolPointsState,
  (state) => state.loadedupdatedSymbolPointIds
);

export const getSelectedSymbolPoints = createSelector(
  getSymbolPointsState,
  getSelectedSymbolPointIds,
  (state, selectedIds) => {
    return state.symbolPoints.filter((point) => selectedIds.includes(point.id));
  }
);

export const symbolPointsQuery = {
  getSymbolPoints,
  getSymbolPointsLoaded,
  getSelectedSymbolPointIds,
  getSelectedSymbolPointIdsStatus,
  updatedSymbolPointIds,
  updatedSymbolPointIdsStatus,
  getSelectedSymbolPoints,
};
