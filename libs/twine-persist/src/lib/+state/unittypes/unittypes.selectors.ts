import { createFeatureSelector, createSelector } from '@ngrx/store';
import { UNITTYPES_FEATURE_KEY, UnittypesState } from './unittypes.reducer';

// Lookup the 'Unittypes' feature state managed by NgRx
const getUnittypesState = createFeatureSelector<UnittypesState>(UNITTYPES_FEATURE_KEY);

const getLoaded = createSelector(
  getUnittypesState,
  (state: UnittypesState) => state.loaded
);
const getError = createSelector(
  getUnittypesState,
  (state: UnittypesState) => state.error
);

const getAllUnittypes = createSelector(
  getUnittypesState,
  getLoaded,
  (state: UnittypesState, isLoaded) => {
    return isLoaded ? state.typeList : [];
  }
);

export const unittypesQuery = {
  getLoaded,
  getError,
  getAllUnittypes
};
