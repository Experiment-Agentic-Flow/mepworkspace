import { createFeatureSelector, createSelector } from '@ngrx/store';
import { GRAPHICAL_TAKEOFF_FEATURE_KEY, GraphicalTakeoffState } from './graphical-takeoff.reducer';

// Lookup the 'GraphicalTakeoff' feature state managed by NgRx
export const getGraphicalTakeoffState = createFeatureSelector<GraphicalTakeoffState>(GRAPHICAL_TAKEOFF_FEATURE_KEY);

export const getSaveAnnotationsSuccess = createSelector(
  getGraphicalTakeoffState,
  (state: GraphicalTakeoffState) => state.saveAnnotationsSuccess
);

export const getSaveAnnotationsFailure = createSelector(
  getGraphicalTakeoffState,
  (state: GraphicalTakeoffState) => state.saveAnnotationsFailure
);

export const getUpdateScaleSuccess = createSelector(
  getGraphicalTakeoffState,
  (state: GraphicalTakeoffState) => state.updateScaleSuccess
);
