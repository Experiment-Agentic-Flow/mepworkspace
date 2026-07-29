import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LabEqDbDto } from '../models/dto/lab-eq-db-dto';
import { LABEQDBS_FEATURE_KEY } from './labeqdb.reducer';
import { LabEqDbsState } from './lab-eq-dbs-state.interface';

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

const getSelectedDb = createSelector(getAllLabEqDbs, getSelectedDbId, (allLabEqDbs: LabEqDbDto[], dbId: string) => {
  let selectedDb = allLabEqDbs.find((d) => d.id === dbId);
  return selectedDb;
});

const getSelectedRateTableId = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.selectedRateTableId);

const getCreatedDb = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdDb);

const getRestoredLabEqDbId = createSelector(getLabEqDbsState, (state: LabEqDbsState) => {
  return state.restoredLabEqDbId;
});

const getRestoredLabEqDb = createSelector(getLabEqDbsState, (state: LabEqDbsState) => {
  return state.restoredLabEqDb;
});

const getDeletedLabEqDb = createSelector(getLabEqDbsState, (state: LabEqDbsState) => {
  return state.deletedLabEqDbId;
});
//Trades
const getTradesLoaded = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.loadedTrades);
const getTradesError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.errorOnTrades);
const getCreatedTrade = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdTrade);
const getCreatedTradeId = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdTradeId);
const getUpdatedTrade = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.updatedTrade);
const getUpdateTradeError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.updatedTradeError);
const getDeletedTrade = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.deletedTradeId);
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

const getDeletedCrew = createSelector(getLabEqDbsState, (state: LabEqDbsState) => {
  return state.deletedCrewId;
});

// BlendedRateTable
const getBlendedRateTablesLoaded = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => state.blendedRateTablesLoaded
);
const getBlendedRateTableError = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => state.errorOnBlendedRateTable
);
const getUpdatedBlendedRateTable = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => state.updatedBlendedRateTable
);
const getUpdatedBlendedRateTableError = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => state.updatedBlendedRateTableError
);
const getBlendedRateTableCreatedId = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => state.createdBlendedRateTableId
);
const getAllBlendedRateTables = createSelector(
  getLabEqDbsState,
  getBlendedRateTablesLoaded,
  (state: LabEqDbsState, isLoaded) => {
    return isLoaded ? state.blendedRateTable : [];
  }
);
const getCreatedBlendedRateTable = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => state.createdBlendedRateTable
);
const getDeletedBlendedRateTable = createSelector(getLabEqDbsState, (state: LabEqDbsState) => {
  return state.deletedBlendedRateTableId;
});

//RateTable
const getRateTablesLoaded = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.rateTablesLoaded);
const getRateTableError = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.errorOnRateTableLoad);
const getCreatedRateTable = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdRateTable);
const getRateTableCreatedId = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.createdRateTableId);
const getPendingColumnOps = createSelector(getLabEqDbsState, (state: LabEqDbsState) => state.pendingColumnOps);
const getColumnOperationsFailed = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => state.pendingColumnOps === 0 && state.columnOperationFailedInBatch
);
// Emit the updated rate table only when no column operations are in flight, so
// consumers rebuild once from the final snapshot instead of per intermediate response.
const getUpdatedRateTable = createSelector(getLabEqDbsState, (state: LabEqDbsState) =>
  state.pendingColumnOps > 0 ? undefined : state.updatedRateTable
);
const getUpdatedRateTableSettings = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => state.updatedRateTableColumnFields
);
const getUpdatedRateTableError = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => state.updatedRateTableError
);
const getAllRateTables = createSelector(getLabEqDbsState, getRateTablesLoaded, (state: LabEqDbsState, isLoaded) => {
  return isLoaded ? state.rateTablesList : [];
});
const getDeletedRateTable = createSelector(getLabEqDbsState, (state: LabEqDbsState) => {
  return state.deletedRateTableId;
});

//RateTableMembers
const getRateTableMembersLoaded = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => state.rateTableMembersLoaded
);
const getRateTableMemberError = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => state.errorOnRateTableMembersLoad
);
const getCreatedRateTableMember = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => state.createdRateTableMember
);
const getRateTableMemberCreatedId = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => state.createdRateTableMemberId
);
const getUpdatedRateTableMember = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => state.updatedRateTableMember
);
const getUpdatedRateTableMemberError = createSelector(
  getLabEqDbsState,
  (state: LabEqDbsState) => state.updatedRateTableMemberError
);
const getAllRateTableMembers = createSelector(
  getLabEqDbsState,
  getRateTableMembersLoaded,
  (state: LabEqDbsState, isLoaded) => {
    return isLoaded ? state.rateTableMembersList : [];
  }
);
const getDeletedRateTableMembers = createSelector(getLabEqDbsState, (state: LabEqDbsState) => {
  return state.deletedRateTableMemberId;
});

export const LabEqDbsQuery = {
  getLaborDatabasesLoaded,
  getLaborDatabasesError,
  getAllLabEqDbs,
  getSelectedDb,
  getSelectedDbId,
  getSelectedRateTableId,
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
  getBlendedRateTablesLoaded,
  getBlendedRateTableError,
  getUpdatedBlendedRateTable,
  getUpdatedBlendedRateTableError,
  getBlendedRateTableCreatedId,
  getAllBlendedRateTables,
  getCreatedBlendedRateTable,
  getDeletedBlendedRateTable,
  getRateTablesLoaded,
  getRateTableError,
  getAllRateTables,
  getCreatedRateTable,
  getRateTableCreatedId,
  getPendingColumnOps,
  getColumnOperationsFailed,
  getUpdatedRateTable,
  getUpdatedRateTableSettings,
  getUpdatedRateTableError,
  getDeletedRateTable,
  getRateTableMembersLoaded,
  getRateTableMemberError,
  getAllRateTableMembers,
  getCreatedRateTableMember,
  getRateTableMemberCreatedId,
  getUpdatedRateTableMember,
  getUpdatedRateTableMemberError,
  getDeletedRateTableMembers,
};
