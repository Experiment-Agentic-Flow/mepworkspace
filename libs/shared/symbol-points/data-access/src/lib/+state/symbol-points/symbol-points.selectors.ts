import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  SYMBOL_POINTS_FEATURE_KEY,
  SymbolPointsState,
  SymbolPointsPartialState,
  symbolPointsAdapter,
} from './symbol-points.reducer';

// Lookup the 'SymbolPoints' feature state managed by NgRx
export const getSymbolPointsState = createFeatureSelector<SymbolPointsPartialState, SymbolPointsState>(SYMBOL_POINTS_FEATURE_KEY);

const { selectAll, selectEntities } = symbolPointsAdapter.getSelectors();

const getSymbolPointIDs = createSelector(getSymbolPointsState, (state) => state.symbolIDs);
const getSymbolPointIDsStatus = createSelector(getSymbolPointsState,(state) => state.loaded);

const getSymbolPoints = createSelector(getSymbolPointsState, (state) => state.symbolPoints);
const getSymbolPointsStatus = createSelector(getSymbolPointsState, (state) => state.IsSymbolPointsLoaded);

export const symbolPointsQuery ={
  getSymbolPointIDs,
  getSymbolPointIDsStatus,
  getSymbolPoints,
  getSymbolPointsStatus
}