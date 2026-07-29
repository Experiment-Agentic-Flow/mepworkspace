import { createFeatureSelector, createSelector } from '@ngrx/store';
import { BULKEDIT_FEATURE_KEY, BulkEditState, bulkEditAdapter } from './bulkedit.reducer';

// Lookup the 'BulkEdit' feature state managed by NgRx
export const selectBulkEditState = createFeatureSelector<BulkEditState>(BULKEDIT_FEATURE_KEY);

const { selectAll, selectEntities } = bulkEditAdapter.getSelectors();

export const selectBulkEditLoaded = createSelector(selectBulkEditState, (state: BulkEditState) => state.loaded);
export const selectBulkEditError = createSelector(selectBulkEditState, (state: BulkEditState) => state.error);
export const selectAllBulkEdit = createSelector(selectBulkEditState, (state: BulkEditState) => selectAll(state));
export const selectBulkEditEntities = createSelector(selectBulkEditState, (state: BulkEditState) =>
  selectEntities(state)
);
export const selectSelectedId = createSelector(selectBulkEditState, (state: BulkEditState) => state.selectedId);
export const selectEntity = createSelector(selectBulkEditEntities, selectSelectedId, (entities, selectedId) =>
  selectedId ? entities[selectedId] : undefined
);

export const selectWaitForFilter = createSelector(selectBulkEditState, (state: BulkEditState) => state.waitForFilter);

// Bulk cables selectors
export const selectBulkCables = createSelector(selectBulkEditState, (state: BulkEditState) => state.bulkCables);
export const selectBulkCablesLoaded = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.bulkCablesLoaded
);
export const selectBulkCablesError = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.bulkCablesError
);

// Row options selectors
export const selectRowOptions = createSelector(selectBulkEditState, (state: BulkEditState) => state.rowOptions);
export const selectRowOptionsForCable = (cableId: string) =>
  createSelector(selectRowOptions, (rowOptions) => rowOptions[cableId] ?? null);

export const selectBatchUpdating = createSelector(selectBulkEditState, (state: BulkEditState) => state.batchUpdating);
export const selectBatchUpdateError = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.batchUpdateError
);

// Batch apply selectors
export const selectBatchApplying = createSelector(selectBulkEditState, (state: BulkEditState) => state.batchApplying);
export const selectBatchApplyError = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.batchApplyError
);
export const selectBatchApplyResponse = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.batchApplyResponse
);
export const selectModifiedCableIds = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.modifiedCableIds
);

// Batch update/apply for protective devices selectors
export const selectBatchUpdatingProtectiveDevices = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.batchUpdatingProtectiveDevices
);
export const selectBatchApplyingProtectiveDevices = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.batchApplyingProtectiveDevices
);
export const selectBatchApplyErrorProtectiveDevices = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.batchApplyErrorProtectiveDevices
);
export const selectBatchApplyResponseProtectiveDevices = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.batchApplyResponseProtectiveDevices
);
export const selectModifiedProtectiveDeviceKeys = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.modifiedProtectiveDeviceKeys
);

//#region Bulk protective devices selectors

export const selectBulkProtectiveDevices = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.bulkProtectiveDevices
);
export const selectBulkProtectiveDevicesLoaded = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.bulkProtectiveDevicesLoaded
);
export const selectBulkProtectiveDevicesError = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.bulkProtectiveDevicesError
);
export const selectProtectiveDeviceRowOptions = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.protectiveDeviceRowOptions
);
export const selectRowOptionsForProtectiveDevice = (ownerId: string) =>
  createSelector(
    selectProtectiveDeviceRowOptions,
    (protectiveDeviceRowOptions) => protectiveDeviceRowOptions[ownerId] ?? null
  );

export const selectBulkProtectiveDeviceByKey = (ownerId: string, locationId: string) =>
  createSelector(
    selectBulkProtectiveDevices,
    (devices) => devices.find((d) => d.ownerId?.toString() === ownerId && d.locationId === locationId) ?? null
  );
export const selectRegulation = createSelector(selectBulkEditState, (state: BulkEditState) => state.regulation);

//#endregion

// Bulk loads selectors
export const selectBulkLoads = createSelector(selectBulkEditState, (state: BulkEditState) => state.bulkLoads);
export const selectBulkLoadsLoaded = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.bulkLoadsLoaded
);

// Load row options selectors
export const selectLoadRowOptions = createSelector(selectBulkEditState, (state: BulkEditState) => state.loadRowOptions);
export const selectRowOptionsForLoad = (loadId: string) =>
  createSelector(selectLoadRowOptions, (loadRowOptions) => loadRowOptions[loadId] ?? null);

// Batch update/apply for loads selectors
export const selectBatchUpdatingLoads = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.batchUpdatingLoads
);
export const selectBatchApplyingLoads = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.batchApplyingLoads
);
export const selectModifiedLoadIds = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.modifiedLoadIds
);
export const selectBatchApplyLoadsError = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.batchApplyLoadsError
);
export const selectBatchApplyLoadsResponse = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.batchApplyLoadsResponse
);

//#region Additional information selectors
export const selectExtraColumns = createSelector(selectBulkEditState, (state: BulkEditState) => state.extraColumns);
export const selectExtraColumnsValues = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.extraColumnsValues
);
export const selectExtraInfo = createSelector(selectBulkEditState, (state: BulkEditState) => state.extraInfo);

// Bulk edit Distribution Boards selectors
export const selectBulkDistributionBoards = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.bulkDistributionBoards
);
export const selectBulkDistributionBoardsLoaded = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.bulkDistributionBoardsLoaded
);
export const selectDistributionBoardRowOptions = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.distributionBoardRowOptions
);
export const selectBatchApplyingDistributionBoards = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.batchApplyingDistributionBoards
);
export const selectBatchUpdatingDistributionBoards = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.batchUpdatingDistributionBoards
);
export const selectModifiedDistributionBoardIds = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.modifiedDistributionBoardIds
);
export const selectBatchApplyDistributionBoardsError = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.batchApplyDistributionBoardsError
);
export const selectBatchApplyDistributionBoardsResponse = createSelector(
  selectBulkEditState,
  (state: BulkEditState) => state.batchApplyDistributionBoardsResponse
);
