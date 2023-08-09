import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AutomaticFittingsState } from './automatic-fittings.reducer';

export const getAutomaticFittingsState = createFeatureSelector<AutomaticFittingsState>('automaticFittings');

export const getNodeSolverResults = createSelector(
  getAutomaticFittingsState,
  (state: AutomaticFittingsState) => state.nodeSolverResults
);

export const getNextBend = createSelector(
  getAutomaticFittingsState,
  (state: AutomaticFittingsState) => state.nextBendConnector
);

export const getLines = createSelector(
  getAutomaticFittingsState,
  (state: AutomaticFittingsState) => state.lines
);

export const automaticFittingsQuery = {
  getNodeSolverResults,
  getNextBend,
  getLines
};
