import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LABEQDBS_FEATURE_KEY, LabEqDbsState } from './labeqdb.reducer';

// Lookup the 'labeqdb' feature state managed by NgRx
const getLabEqDbsState = createFeatureSelector<LabEqDbsState>(LABEQDBS_FEATURE_KEY);

const getLaborDatabasesLoaded = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.loadedLaborDatabases);
const getLaborDatabasesError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.errorOnLaborDatabases);
const getUpdatedDb = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.updatedDb);
const getUpdateDbError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.updatedError);
const getCreatedDbId = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdDbId);
const getDuplicatedLabEqDbId = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.duplicatedId);
const getDuplicatedLabEqDb = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.duplicated);

const getAllLabEqDbs = createSelector(getLabEqDbsState, getLaborDatabasesLoaded, (state: LabEqDbsState, isLoaded) => {
  return isLoaded ? state.laborDatabases : [];
});
const getSelectedDbId = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.selectedDbId);

const getCreatedDb = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdDb);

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
  getLaborDatabasesLoaded,
  getLaborDatabasesError,
  getAllLabEqDbs,
  getSelectedDbId,
  getCreatedDb,
  getCreatedDbId,
  getUpdatedDb,
  getUpdateDbError,
  getDuplicatedLabEqDb,
  getDuplicatedLabEqDbId,
  getRestoredLabEqDb,
  getRestoredLabEqDbId,
  getDeletedLabEqDb
};
