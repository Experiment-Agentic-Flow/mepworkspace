import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LABEQDBS_FEATURE_KEY, LabEqDbsState } from './labeqdb.reducer';

// Lookup the 'labeqdb' feature state managed by NgRx
const getLabEqDbsState = createFeatureSelector<LabEqDbsState>(LABEQDBS_FEATURE_KEY);

const getLoaded = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.loaded);
const getError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.error);
const getUpdated = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.updated);
const getUpdatedError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.updatedError);
const getCreatedId = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdId);
const getDuplicatedLabEqDbId = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.duplicatedId);
const getDuplicatedLabEqDb = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.duplicated);

const getAllLabEqDbs = createSelector(getLabEqDbsState, getLoaded, (state: LabEqDbsState, isLoaded) => {
  return isLoaded ? state.list : [];
});

const getCreated = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.created);

const getRestoredLabEqDbId = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => {
    return state.restoredLabEqDbId;
  }
);

const getRestoredLabEqDb = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => {
    return state.restoredLabEqDb;
  }
);

const getDeletedLabEqDb = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => {
    return state.deletedLabEqDbId;
  }
);

export const LabEqDbsQuery = {
  getLoaded,
  getError,
  getAllLabEqDbs,
  getCreated,
  getCreatedId,
  getUpdated,
  getUpdatedError,
  getDuplicatedLabEqDb,
  getDuplicatedLabEqDbId,
  getRestoredLabEqDb,
  getRestoredLabEqDbId,
  getDeletedLabEqDb
};
