import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AutomaticFittingsState } from './automatic-fittings.reducer';

export const getAutomaticFittingsState = createFeatureSelector<AutomaticFittingsState>('automaticFittings');

export const getNodeSolverResults = createSelector(
  getAutomaticFittingsState,
  (state: AutomaticFittingsState) => state.nodeSolverResults
);

export const getConnectorToSolve = createSelector(
  getAutomaticFittingsState,
  (state: AutomaticFittingsState) => state.connectorToSolve
);

export const getLineSegments = createSelector(
  getAutomaticFittingsState,
  (state: AutomaticFittingsState) => state.lineSegments
);

export const automaticFittingsQuery = {
  getNodeSolverResults,
  getConnectorToSolve,
  getLineSegments
};
