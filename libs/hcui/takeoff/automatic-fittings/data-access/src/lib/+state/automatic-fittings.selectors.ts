import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AutomaticFittingsState } from './automatic-fittings.reducer';

export const automaticFittingsState = createFeatureSelector<AutomaticFittingsState>('automaticFittings');

export const getNodeSolverResults = createSelector(
  automaticFittingsState,
  (state: AutomaticFittingsState) => state.nodeSolverResults
);

export const getConnectorToSolve = createSelector(
  automaticFittingsState,
  (state: AutomaticFittingsState) => state.connectorToSolve
);

export const getLineSegments = createSelector(
  automaticFittingsState,
  (state: AutomaticFittingsState) => state.lineSegments
);

export const getFittingsSolutions = createSelector(
  automaticFittingsState,
  (state: AutomaticFittingsState) => state.partialFittingSolutions
);

export const automaticFittingsQuery = {
  getNodeSolverResults,
  getConnectorToSolve,
  getLineSegments,
  getFittingsSolutions
};
