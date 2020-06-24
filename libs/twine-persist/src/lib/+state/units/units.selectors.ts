import { createFeatureSelector, createSelector, State } from '@ngrx/store';
import { UNITS_FEATURE_KEY, UnitsState } from './units.reducer';

// Lookup the 'Units' feature state managed by NgRx
const getUnitsState = createFeatureSelector<UnitsState>(UNITS_FEATURE_KEY);
const getCreatedId = createSelector(getUnitsState, (state: UnitsState) => state.createdId);
const getCreated = createSelector(getUnitsState, (state: UnitsState) => state.created);
const getUpdated = createSelector(getUnitsState, (state: UnitsState) => state.updated);

const getLoaded = createSelector(
  getUnitsState,
  (state: UnitsState) => state.loaded
);
const getUnitsError = createSelector(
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
const getDeletedUnit = createSelector(
  getUnitsState,
  (state: UnitsState) => {
    return state.deletedUnitId;
  }
);
const getRestoredUnit = createSelector(
  getUnitsState,
  (state: UnitsState) => {
    return state.restoredUnitId;
  }
);

export const unitsQuery = {
  getLoaded,
  getUnitsError,
  getAllUnits,
  getDeletedUnit,
  getRestoredUnit,
  getCreatedId,
  getCreated,
  getUpdated
};
