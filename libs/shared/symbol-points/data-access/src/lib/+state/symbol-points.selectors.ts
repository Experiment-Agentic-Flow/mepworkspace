import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  SYMBOL_POINTS_FEATURE_KEY,
  SymbolPointsState,
  SymbolPointsPartialState,
} from './symbol-points.reducer';

export const getSymbolPointsState = createFeatureSelector<SymbolPointsPartialState, SymbolPointsState>(SYMBOL_POINTS_FEATURE_KEY);

const getSymbolPoints = createSelector(getSymbolPointsState, (state) => state.symbolPoints);
const getSymbolPointsLoaded = createSelector(getSymbolPointsState, (state) => state.loaded);

export const symbolPointsQuery = {
  getSymbolPoints,
  getSymbolPointsLoaded
}