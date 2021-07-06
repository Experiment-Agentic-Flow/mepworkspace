import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  SYMBOL_POINTS_FEATURE_KEY,
  State,
  SymbolPointsPartialState,
  symbolPointsAdapter,
} from './symbol-points.reducer';

// Lookup the 'SymbolPoints' feature state managed by NgRx
export const getSymbolPointsState = createFeatureSelector<SymbolPointsPartialState, State>(SYMBOL_POINTS_FEATURE_KEY);

const { selectAll, selectEntities } = symbolPointsAdapter.getSelectors();

export const getSymbolPointsLoaded = createSelector(getSymbolPointsState, (state: State) => state.loaded);

export const getSymbolPointsError = createSelector(getSymbolPointsState, (state: State) => state.error);

export const getAllSymbolPoints = createSelector(getSymbolPointsState, (state: State) => selectAll(state));

export const getSymbolPointsEntities = createSelector(getSymbolPointsState, (state: State) => selectEntities(state));

export const getSelectedId = createSelector(getSymbolPointsState, (state: State) => state.selectedId);

export const getSelected = createSelector(
  getSymbolPointsEntities,
  getSelectedId,
  (entities, selectedId) => selectedId && entities[selectedId]
);
