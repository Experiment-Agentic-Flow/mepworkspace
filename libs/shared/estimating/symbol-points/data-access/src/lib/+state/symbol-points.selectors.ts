import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SYMBOL_POINTS_FEATURE_KEY, SymbolPointsPartialState, SymbolPointsState } from './symbol-points.reducer';

export const getSymbolPointsState = createFeatureSelector<SymbolPointsPartialState, SymbolPointsState>(
  SYMBOL_POINTS_FEATURE_KEY
);

export const getAllSymbolPoints = createSelector(getSymbolPointsState, (state) => state.allSymbolPoints);

export const getSelectedCompanySymbolPointIds = createSelector(getSymbolPointsState, (state) => {
  return state.selectedCompanySymbolPointIds;
});

export const getSelectedDefaultSymbolPointIds = createSelector(getSymbolPointsState, (state) => {
  return state.selectedDefaultSymbolPointIds;
});

export const getAllSelectedSymbolPointIds = createSelector(getSymbolPointsState, (state) => {
  return state.selectedDefaultSymbolPointIds.concat(state.selectedCompanySymbolPointIds);
});

export const getAllSelectedSymbolPoints = createSelector(
  getSymbolPointsState,
  getAllSelectedSymbolPointIds,
  (state, companyAllSelectedSymbolPointIds) => {
    return state.allSymbolPoints.filter((symbolPoint) => companyAllSelectedSymbolPointIds.includes(symbolPoint.id));
  }
);

export const symbolPointsQuery = {
  getAllSymbolPoints,
  getSelectedCompanySymbolPointIds,
  getSelectedDefaultSymbolPointIds,
  getAllSelectedSymbolPointIds,
  getAllSelectedSymbolPoints,
};
