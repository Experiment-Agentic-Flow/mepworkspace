import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  SYMBOL_POINTS_FEATURE_KEY,
  SymbolPointsState,
  SymbolPointsPartialState,
  symbolPointsAdapter,
} from './symbol-points.reducer';

export const getSymbolPointsState = createFeatureSelector<SymbolPointsPartialState, SymbolPointsState>(SYMBOL_POINTS_FEATURE_KEY);

const { selectAll, selectEntities } = symbolPointsAdapter.getSelectors();

const getSymbolPoints = createSelector(getSymbolPointsState, (state) => state.symbolPoints);
const getSymbolPointsLoaded = createSelector(getSymbolPointsState, (state) => state.loaded);

export const symbolPointsQuery = {
  getSymbolPoints,
  getSymbolPointsLoaded
}