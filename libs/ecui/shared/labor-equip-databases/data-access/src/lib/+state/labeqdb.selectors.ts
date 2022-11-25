import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LABEQDBS_FEATURE_KEY, LabEqDbsState } from './labeqdb.reducer';

// Lookup the 'labeqdb' feature state managed by NgRx
const getLabEqDbsState = createFeatureSelector<LabEqDbsState>(LABEQDBS_FEATURE_KEY);

const getLaborDatabasesLoaded = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.loadedLaborDatabases);
const getLaborDatabasesError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.errorOnLaborDatabases);
const getUpdated = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.updated);
const getUpdatedError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.updatedError);
const getCreatedId = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdDbId);
const getDuplicatedLabEqDbId = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.duplicatedId);
const getDuplicatedLabEqDb = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.duplicated);

const getAllLabEqDbs = createSelector(getLabEqDbsState, getLaborDatabasesLoaded, (state: LabEqDbsState, isLoaded) => {
  return isLoaded ? state.laborDatabases : [];
});
const getSelectedDbId = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.selectedDbId);

const getCreated = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdDb);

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
  getLoaded: getLaborDatabasesLoaded,
  getError: getLaborDatabasesError,
  getAllLabEqDbs,
  getSelectedDbId,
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
