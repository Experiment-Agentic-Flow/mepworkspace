import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SYMBOL_POINTS_FEATURE_KEY, SymbolPointsPartialState, SymbolPointsState } from './symbol-points.reducer';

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
  (state) => state.loadedUpdatedSymbolPointIds
);

export const getSelectedSymbolPoints = createSelector(
  getSymbolPointsState,
  getSelectedSymbolPointIds,
  (state, selectedIds) => {
    return state.symbolPoints.filter((point) => selectedIds.includes(point.id));
  }
);

export const getCompanySelectedSymbolPointIds = createSelector(getSymbolPointsState, (state) => {
  return state.companySelectedSymbolPointIds;
});

export const getCompanySelectedDefaultSymbolPointIds = createSelector(getSymbolPointsState, (state) => {
  return state.companySelectedDefaultSymbolPointIds;
});

export const getCompanyAllSelectedSymbolPointIds = createSelector(getSymbolPointsState, (state) => {
  return state.companySelectedDefaultSymbolPointIds.concat(state.companySelectedSymbolPointIds);
});
export const getCompanyAllSelectedSymbolPoints = createSelector(
  getSymbolPointsState,
  getCompanyAllSelectedSymbolPointIds,
  (state, companyAllSelectedSymbolPointIds) => {
    return state.symbolPoints.filter((symbolPoint) => companyAllSelectedSymbolPointIds.includes(symbolPoint.id));
  }
);

export const symbolPointsQuery = {
  getSymbolPoints,
  getSymbolPointsLoaded,
  getSelectedSymbolPointIds,
  getSelectedSymbolPoints,
  getSelectedSymbolPointIdsStatus,
  updatedSymbolPointIds,
  updatedSymbolPointIdsStatus,
  getCompanySelectedSymbolPointIds,
  getCompanySelectedDefaultSymbolPointIds,
  getCompanyAllSelectedSymbolPointIds,
  getCompanyAllSelectedSymbolPoints,
};
