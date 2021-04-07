import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DirectCostsState } from './direct-costs.reducer';

// Lookup the 'DirectCosts' feature state managed by NgRx
export const getDirectCostsState = createFeatureSelector<DirectCostsState>('directCosts');

export const getIsPanelOpened = createSelector(getDirectCostsState, (state: DirectCostsState) => state.isPanelOpened);

export const directCostsQuery = {
  getIsPanelOpened,
};
