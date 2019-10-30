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

const getCreatedId = createSelector(
  getUnitsState,
  (State: UnitsState) => State.createdId
);

const getAllUnits = createSelector(
  getUnitsState,
  getLoaded,
  (state: UnitsState, isLoaded) => {
    return isLoaded ? state.list : [];
  }
);

const getAllOppositeUnitSystemUnits = createSelector(
  getUnitsState,
  getLoaded,
  (state: UnitsState, isLoaded) => {
    return isLoaded ? state.OppositeUnitSystemUnitsList : [];
  }
);

const getSelectedId = createSelector(
  getUnitsState,
  (state: UnitsState) => state.selectedId
);
const getSelectedUnits = createSelector(
  getAllUnits,
  getSelectedId,
  (units, id) => {
    const result = units.find(it => it['id'] === id);
    return result ? Object.assign({}, result) : undefined;
  }
);

const getCreated = createSelector(
  getUnitsState,
  (state: UnitsState) => state.created
);

export const unitsQuery = {
  getLoaded,
  getError,
  getAllUnits,
  getAllOppositeUnitSystemUnits,
  getSelectedUnits,
  getCreatedId,
  getCreated
};
