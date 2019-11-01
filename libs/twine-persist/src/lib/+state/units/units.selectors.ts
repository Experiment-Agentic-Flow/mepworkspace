import { createFeatureSelector, createSelector, State } from '@ngrx/store';
import { UNITS_FEATURE_KEY, UnitsState } from './units.reducer';

// Lookup the 'Units' feature state managed by NgRx
const getUnitsState = createFeatureSelector<UnitsState>(UNITS_FEATURE_KEY);

const getLoaded = createSelector(
  getUnitsState,
  (state: UnitsState) => state.loaded
);
const getError = createSelector(
  getUnitsState,
  (state: UnitsState) => state.error
);
const getAllUnits = createSelector(
  getUnitsState,
  getLoaded,
  (state: UnitsState, isLoaded) => {
    return isLoaded ? state.list : [];
  }
);

export const unitsQuery = {
  getLoaded,
  getError,
  getAllUnits
};
