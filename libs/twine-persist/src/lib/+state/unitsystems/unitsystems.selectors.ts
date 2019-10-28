import { createFeatureSelector, createSelector } from '@ngrx/store';
import { UNITSYSTEMS_FEATURE_KEY, UnitsystemsState } from './unitsystems.reducer';

// Lookup the 'Unitsystems' feature state managed by NgRx
const getUnitsystemsState = createFeatureSelector<UnitsystemsState>(UNITSYSTEMS_FEATURE_KEY);

const getLoaded = createSelector(
  getUnitsystemsState,
  (state: UnitsystemsState) => state.loaded
);
const getError = createSelector(
  getUnitsystemsState,
  (state: UnitsystemsState) => state.error
);

const getAllUnitsystems = createSelector(
  getUnitsystemsState,
  getLoaded,
  (state: UnitsystemsState, isLoaded) => {
    return isLoaded ? state.systemList : [];
  }
);
const getSelectedId = createSelector(
  getUnitsystemsState,
  (state: UnitsystemsState) => state.selectedId
);
const getSelectedUnitsystems = createSelector(
  getAllUnitsystems,
  getSelectedId,
  (unitsystems, id) => {
    const result = unitsystems.find(it => it['id'] === id);
    return result ? Object.assign({}, result) : undefined;
  }
);

export const unitsystemsQuery = {
  getLoaded,
  getError,
  getAllUnitsystems,
  getSelectedUnitsystems
};
