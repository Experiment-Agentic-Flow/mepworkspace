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

const getSymbolPoints = createSelector(getSymbolPointsState, (state) => state.symbolPoints);
const getSymbolPointsStatus = createSelector(getSymbolPointsState, (state) => state.loaded);

export const symbolPointsQuery ={
  getSymbolPoints,
  getSymbolPointsStatus
}