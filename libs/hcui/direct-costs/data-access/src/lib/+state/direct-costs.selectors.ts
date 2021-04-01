import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DIRECT_COSTS_FEATURE_KEY, State, DirectCostsPartialState, directCostsAdapter } from './direct-costs.reducer';

// Lookup the 'DirectCosts' feature state managed by NgRx
export const getDirectCostsState = createFeatureSelector<DirectCostsPartialState, State>(DIRECT_COSTS_FEATURE_KEY);

const { selectAll, selectEntities } = directCostsAdapter.getSelectors();

export const getDirectCostsLoaded = createSelector(getDirectCostsState, (state: State) => state.loaded);

export const getDirectCostsError = createSelector(getDirectCostsState, (state: State) => state.error);

export const getAllDirectCosts = createSelector(getDirectCostsState, (state: State) => selectAll(state));

export const getDirectCostsEntities = createSelector(getDirectCostsState, (state: State) => selectEntities(state));

export const getSelectedId = createSelector(getDirectCostsState, (state: State) => state.selectedId);

export const getSelected = createSelector(
  getDirectCostsEntities,
  getSelectedId,
  (entities, selectedId) => selectedId && entities[selectedId]
);
