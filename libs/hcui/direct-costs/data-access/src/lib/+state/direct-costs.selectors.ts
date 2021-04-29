import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DirectCostsState, DIRECT_COSTS_FEATURE_KEY } from './direct-costs.reducer';

// Lookup the 'DirectCosts' feature state managed by NgRx
export const getDirectCostsState = createFeatureSelector<DirectCostsState>(DIRECT_COSTS_FEATURE_KEY);

export const getIsPanelOpened = createSelector(getDirectCostsState, (state: DirectCostsState) => state.isPanelOpened);
const getDirectCostsLoaded = createSelector(getDirectCostsState, (state: DirectCostsState) => state.directCostsList);

const getDirectCostsLoadedStatus = createSelector(getDirectCostsState, (state) => state.hasLoadedDirectCosts);

export const directCostsQuery = {
  getIsPanelOpened,
  getDirectCostsLoaded,
  getDirectCostsLoadedStatus,
};
