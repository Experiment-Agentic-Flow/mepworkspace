import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LABEQDBS_FEATURE_KEY, LabEqDbsState } from './labeqdb.reducer';

// Lookup the 'labeqdb' feature state managed by NgRx
const getLabEqDbsState = createFeatureSelector<LabEqDbsState>(LABEQDBS_FEATURE_KEY);

const getLaborDatabasesLoaded = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.loadedLaborDatabases);
const getLaborDatabasesError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.databaseError);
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
//Trades
const getTradesLoaded = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.loadedTrades);
const getTradesError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.errorOnTrades);
const getCreatedTrade = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdTrade);
const getCreatedTradeId = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdTradeId);
const getUpdatedTrade = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.updatedTrade);
const getUpdateTradeError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.updatedTradeError);
const getDeletedTrade = createSelector(getLabEqDbsState,(state:LabEqDbsState)=>state.deletedTradeId);
const getAllTrades = createSelector(getLabEqDbsState, getTradesLoaded, (state: LabEqDbsState, isLoaded) => {
  return isLoaded ? state.trades : [];
});

/** ********************************************************************* ******************
|   *                          CREW SELECTORS START                                     *   |
*** ********************************************************************* *****************/
const getLabEqCrewLoaded = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.crewLoaded);
const getLabEqCrewError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.errorOnCrewLoad);
const getUpdatedCrew = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.updatedCrew);
const getUpdatedCrewError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.updatedCrewError);
const getCrewCreatedId = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdCrewId);

const getAllLabEqCrew = createSelector(getLabEqDbsState, getLabEqCrewLoaded, (state: LabEqDbsState, isLoaded) => {
  return isLoaded ? state.crewList : [];
});

const getSelectedCrewId = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.selectedCrewId);

const getCreatedCrew = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdCrew);

const getDeletedLabEqCrew = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => {
    return state.deletedCrewId;
  }
);
/** ********************************************************************* ******************
|   *                          CREW SELECTORS END                                       *   |
*** ********************************************************************* *****************/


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
  getDeletedLabEqDb,
  getTradesLoaded,
  getTradesError,
  getCreatedTradeId,
  getAllTrades,
  getCreatedTrade,
  getUpdatedTrade,
  getUpdateTradeError,
  getDeletedTrade,

  /** CREW */
  getCrewLoaded: getLabEqCrewLoaded,
  getCrewError: getLabEqCrewError,
  getAllLabEqCrew,
  getSelectedCrewId,
  getCreatedCrew,
  getCrewCreatedId,
  getUpdatedCrew,
  getUpdatedCrewError,
  getDeletedLabEqCrew
};
