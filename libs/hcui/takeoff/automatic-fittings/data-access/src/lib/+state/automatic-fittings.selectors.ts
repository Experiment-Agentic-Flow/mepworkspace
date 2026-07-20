import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AutomaticFittingsState } from './automatic-fittings.reducer';

export const automaticFittingsState = createFeatureSelector<AutomaticFittingsState>('automaticFittings');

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
  getConnectorToSolve,
  getLineSegments,
  getFittingsSolutions,
};
