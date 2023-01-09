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
const getSelectedRatetableId = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.selectedRatetableId);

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
// Crews
const getCrewLoaded = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.crewLoaded);
const getCrewError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.errorOnCrewLoad);
const getUpdatedCrew = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.updatedCrew);
const getUpdatedCrewError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.updatedCrewError);
const getCrewCreatedId = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdCrewId);

const getAllCrews = createSelector(getLabEqDbsState, getCrewLoaded, (state: LabEqDbsState, isLoaded) => {
  return isLoaded ? state.crewList : [];
});

const getCreatedCrew = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdCrew);

const getDeletedCrew = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => {
    return state.deletedCrewId;
  }
);

// BlendedRateTable
const getBlendedRateTableLoaded = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.blendedRateTableLoaded);
const getBlendedRateTableError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.errorOnBlendedRateTable);
const getUpdatedBlendedRateTable = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.updatedBlendedRateTable);
const getUpdatedBlendedRateTableError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.updatedBlendedRateTableError);
const getBlendedRateTableCreatedId = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdBlendedRateTableId);
const getBlendedRateTable = createSelector(getLabEqDbsState, getBlendedRateTableLoaded, (state: LabEqDbsState, isLoaded) => {
  return isLoaded ? state.blendedRateTable : [];
});
const getCreatedBlendedRateTable = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdBlendedRateTable);
const getDeletedBlendedRateTable = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => {
    return state.deletedBlendedRateTableId;
  }
);

//RateTable
const getRatetablesLoaded = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.ratetablesLoaded);
const getRatetableError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.errorOnRatetableLoad);
const getCreatedRatetable = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdRatetable);
const getRatetableCreatedId = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdRatetableId);
const getUpdatedRatetable = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.updatedRatetable);
const getUpdatedRatetableError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.updatedRatetableError);
const getAllRatetables = createSelector(getLabEqDbsState, getRatetablesLoaded, (state: LabEqDbsState, isLoaded) => {
  return isLoaded ? state.ratetablesList : [];
});
const getDeletedRatetable = createSelector(getLabEqDbsState, (state: LabEqDbsState) => {
  return state.deletedRatetableId;
});

//RateTableMembers
const getRatetableMembersLoaded = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.ratetableMembersLoaded);
const getRatetableMembersError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.errorOnRatetableMembersLoad);
const getCreatedRatetableMember = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdRatetableMember);
const getRatetableMemberCreatedId = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdRatetableMemberId);
const getUpdatedRatetableMember = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.updatedRatetableMember);
const getUpdatedRatetableMemberError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.updatedRatetableMemberError);
const getAllRatetableMembers = createSelector(getLabEqDbsState, getRatetableMembersLoaded, (state: LabEqDbsState, isLoaded) => {
  return isLoaded ? state.ratetableMembersList : [];
});
const getDeletedRatetableMember = createSelector(getLabEqDbsState, (state: LabEqDbsState) => {
  return state.deletedRatetableMemberId;
});

export const LabEqDbsQuery = {
  getLaborDatabasesLoaded,
  getLaborDatabasesError,
  getAllLabEqDbs,
  getSelectedDbId,
  getSelectedRatetableId,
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
  getCrewLoaded,
  getCrewError,
  getAllCrews,
  getCreatedCrew,
  getCrewCreatedId,
  getUpdatedCrew,
  getUpdatedCrewError,
  getDeletedCrew,
  getBlendedRateTableLoaded,
  getBlendedRateTableError,
  getUpdatedBlendedRateTable,
  getUpdatedBlendedRateTableError,
  getBlendedRateTableCreatedId,
  getBlendedRateTable,
  getCreatedBlendedRateTable,
  getDeletedBlendedRateTable,
  getRatetablesLoaded,
  getRatetableError,
  getAllRatetables,
  getCreatedRatetable,
  getRatetableCreatedId,
  getUpdatedRatetable,
  getUpdatedRatetableError,
  getDeletedRatetable,
  getRatetableMembersLoaded,
  getRatetableMembersError,
  getAllRatetableMembers,
  getCreatedRatetableMember,
  getRatetableMemberCreatedId,
  getUpdatedRatetableMember,
  getUpdatedRatetableMemberError,
  getDeletedRatetableMember
};
