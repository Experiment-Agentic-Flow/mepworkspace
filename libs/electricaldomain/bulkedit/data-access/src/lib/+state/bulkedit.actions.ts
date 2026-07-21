import { ViewCable } from '@hcworkspace/electricaldomain/cable/data-access';
import { ViewLoad } from '@hcworkspace/electricaldomain/load/data-access';
import { ViewDistributionBoard } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { DisplayableDistributionBoard } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { createAction, props } from '@ngrx/store';
import { DeviceCombinationEntity } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import {
  ApplyResponseForMultipleCables,
  ApplyResponseForMultipleLoads,
  ApplyResponseForMultipleProtectiveDevices,
  ApplyResponseForMultipleDistributionBoards,
  BatchCalculateCurrentRequest,
  BatchCalculateCurrentResponse,
  BatchUpdateCablesResponse,
  BatchUpdateDeviceCombinationResponse,
  BatchUpdateDistributionBoardsResponse,
  BatchUpdateLoadsResponse,
  BulkEditEntity,
  BulkEditExtraInfo,
  CustomColumn,
  DeviceOwnershipFilter,
  DisplayableDeviceCombination,
  DisplayableViewCable,
  DisplayableViewLoad,
  ProtectiveDeviceCombinationBulkResponse,
  ViewCablePatch,
  ViewLoadPatch,
  DisplayableViewDistributionBoard,
  ViewDistributionBoardPatch,
} from './bulkedit.models';

export const initBulkEdit = createAction('[BulkEdit Page] Init');

export const loadBulkEditSuccess = createAction(
  '[BulkEdit/API] Load BulkEdit Success',
  props<{ bulkEdit: BulkEditEntity[] }>()
);

export const loadBulkEditFailure = createAction('[BulkEdit/API] Load BulkEdit Failure', props<{ error: any }>());

export const waitForFilter = createAction('[BulkEdit] Wait For Filter');
export const waitForFilterCompleted = createAction('[BulkEdit] Wait For Filter completed');

export const waitForExtraInfo = createAction('[BulkEdit] Wait For Extra Info', props<{ discriminator: string }>());
export const waitForExtraInfoCompleted = createAction('[BulkEdit] Wait For Extra Info completed');
export const updateExtraInfo = createAction(
  '[BulkEdit] Update Extra Info',
  props<{ ExtraInfo: Partial<BulkEditExtraInfo> }>()
);
export const updateExtraColumns = createAction('[BulkEdit] Update Extra Columns', props<{ Columns: CustomColumn[] }>());
export const updateExtraColumnsValues = createAction(
  '[BulkEdit] Update Extra Columns Values',
  props<{ values: Record<string, Record<string, any>> }>()
);
// Bulk cables actions
export const getBulkCables = createAction(
  '[BulkEdit] Get Bulk Cables',
  props<{ projectId: string; cableIds: string[] | undefined }>()
);
export const getBulkCablesSuccess = createAction(
  '[BulkEdit] Get Bulk Cables Success',
  props<{ cables: DisplayableViewCable[] }>()
);
export const getBulkCablesFailure = createAction('[BulkEdit] Get Bulk Cables Failure', props<{ error: any }>());

// Row options actions
export const getRowCableOptionsWithCurrentState = createAction(
  '[BulkEdit] Get Row Cable Options With Current State',
  props<{ projectId: string; cableId: string; stateHash: string; currentState: ViewCable }>()
);
export const getRowCableOptionsWithCurrentStateSuccess = createAction(
  '[BulkEdit] Get Row Cable Options With Current State Success',
  props<{ cableId: string; stateHash: string; options: any }>()
);
export const getRowCableOptionsWithCurrentStateFailure = createAction(
  '[BulkEdit] Get Row Cable Options With Current State Failure',
  props<{ cableId: string; error: any }>()
);

// Update a single cable row in the bulk cables list after cell edit
export const updateBulkCableRow = createAction(
  '[BulkEdit] Update Bulk Cable Row',
  props<{ cableId: string; changes: Partial<DisplayableViewCable> }>()
);

// Batch update actions
export const batchUpdateCables = createAction(
  '[BulkEdit] Batch Update Cables',
  props<{ projectId: string; cables: ViewCable[]; patch: ViewCablePatch }>()
);
export const batchUpdateCablesSuccess = createAction(
  '[BulkEdit] Batch Update Cables Success',
  props<{ response: BatchUpdateCablesResponse }>()
);
export const batchUpdateCablesFailure = createAction('[BulkEdit] Batch Update Cables Failure', props<{ error: any }>());

export const batchUpdateProtectiveDevices = createAction(
  '[BulkEdit] Batch Update Protective Devices',
  props<{
    projectId: string;
    devices: DisplayableDeviceCombination[];
    toBeAppliedStates: DisplayableDeviceCombination[];
  }>()
);
export const batchUpdateProtectiveDevicesSuccess = createAction(
  '[BulkEdit] Batch Update Protective Devices Success',
  props<{ response: BatchUpdateDeviceCombinationResponse }>()
);
export const batchUpdateProtectiveDevicesFailure = createAction(
  '[BulkEdit] Batch Update Protective Devices Failure',
  props<{ error: any }>()
);

// Batch apply actions
export const batchApplyCables = createAction(
  '[BulkEdit] Batch Apply Cables',
  props<{ projectId: string; proposedStates: ViewCable[] }>()
);
export const batchApplyCablesSuccess = createAction(
  '[BulkEdit] Batch Apply Cables Success',
  props<{ response: ApplyResponseForMultipleCables }>()
);
export const batchApplyCablesFailure = createAction('[BulkEdit] Batch Apply Cables Failure', props<{ error: any }>());

// Bulk loads actions
export const getBulkLoads = createAction(
  '[BulkEdit] Get Bulk Loads',
  props<{ projectId: string; loadIds?: string[] | null }>()
);
export const getBulkLoadsSuccess = createAction(
  '[BulkEdit] Get Bulk Loads Success',
  props<{ loads: DisplayableViewLoad[] }>()
);
export const getBulkLoadsFailure = createAction('[BulkEdit] Get Bulk Loads Failure', props<{ error: any }>());

// Load row options actions
export const getRowLoadOptionsWithCurrentState = createAction(
  '[BulkEdit] Get Row Load Options With Current State',
  props<{ projectId: string; loadId: string; stateHash: string; currentState: any }>()
);
export const getRowLoadOptionsWithCurrentStateSuccess = createAction(
  '[BulkEdit] Get Row Load Options With Current State Success',
  props<{ loadId: string; stateHash: string; options: any }>()
);
export const getRowLoadOptionsWithCurrentStateFailure = createAction(
  '[BulkEdit] Get Row Load Options With Current State Failure',
  props<{ loadId: string; error: any }>()
);

// Update a single load row in the bulk loads list after cell edit
export const updateBulkLoadRow = createAction(
  '[BulkEdit] Update Bulk Load Row',
  props<{ loadId: string; changes: Partial<DisplayableViewLoad> }>()
);

// Batch update actions for loads
export const batchUpdateLoads = createAction(
  '[BulkEdit] Batch Update Loads',
  props<{ projectId: string; loads: ViewLoad[]; patch: ViewLoadPatch }>()
);
export const batchUpdateLoadsSuccess = createAction(
  '[BulkEdit] Batch Update Loads Success',
  props<{ response: BatchUpdateLoadsResponse }>()
);
export const batchUpdateLoadsFailure = createAction('[BulkEdit] Batch Update Loads Failure', props<{ error: any }>());

// Batch calculate current for loads
export const batchCalculateCurrent = createAction(
  '[BulkEdit] Batch Calculate Current',
  props<{ request: BatchCalculateCurrentRequest }>()
);
export const batchCalculateCurrentSuccess = createAction(
  '[BulkEdit] Batch Calculate Current Success',
  props<{ response: BatchCalculateCurrentResponse; requestItems: BatchCalculateCurrentRequest['items'] }>()
);
export const batchCalculateCurrentFailure = createAction(
  '[BulkEdit] Batch Calculate Current Failure',
  props<{ error: any; requestItems: BatchCalculateCurrentRequest['items'] }>()
);

// Batch apply actions for loads
export const batchApplyLoads = createAction(
  '[BulkEdit] Batch Apply Loads',
  props<{ projectId: string; proposedStates: ViewLoad[] }>()
);
export const batchApplyLoadsSuccess = createAction(
  '[BulkEdit] Batch Apply Loads Success',
  props<{ response: ApplyResponseForMultipleLoads }>()
);
export const batchApplyLoadsFailure = createAction('[BulkEdit] Batch Apply Loads Failure', props<{ error: any }>());

//#region Bulk protective devices actions

export const getBulkProtectiveDevices = createAction(
  '[BulkEdit] Get Bulk Protective Devices',
  props<{ projectId: string; filter: DeviceOwnershipFilter[] | null }>()
);
export const getBulkProtectiveDevicesSuccess = createAction(
  '[BulkEdit] Get Bulk Protective Devices Success',
  props<{ response: ProtectiveDeviceCombinationBulkResponse }>()
);
export const getBulkProtectiveDevicesFailure = createAction(
  '[BulkEdit] Get Bulk Protective Devices Failure',
  props<{ error: any }>()
);
export const updateBulkProtectiveDeviceRow = createAction(
  '[BulkEdit] Update Bulk Protective Device Row',
  props<{ targetRows: { ownerId: string; locationId: string }[]; changes: Partial<DisplayableDeviceCombination> }>()
);

export const bulkChangeDeviceRowSuccess = createAction(
  '[BulkEdit] Bulk Change Device Row Success',
  props<{ ownerId: string; locationId: string; deviceCombinationEntity: DeviceCombinationEntity }>()
);
export const bulkChangeDeviceRowFailure = createAction(
  '[BulkEdit] Bulk Change Device Row Failure',
  props<{ ownerId: string; locationId: string; error: any }>()
);

// Batch apply for protective devices actions
export const batchApplyProtectiveDevices = createAction(
  '[BulkEdit] Batch Apply Protective Devices',
  props<{ projectId: string; proposedStates: DisplayableDeviceCombination[] }>()
);
export const batchApplyProtectiveDevicesSuccess = createAction(
  '[BulkEdit] Batch Apply Protective Devices Success',
  props<{ response: ApplyResponseForMultipleProtectiveDevices }>()
);
export const batchApplyProtectiveDevicesFailure = createAction(
  '[BulkEdit] Batch Apply Protective Devices Failure',
  props<{ error: any }>()
);

// Event emission actions
export const emitProtectiveDeviceTriggeredEvents = createAction(
  '[BulkEdit] Emit Protective Device Triggered Events',
  props<{ eventIds: string[] }>()
);
export const emitProtectiveDeviceTriggeredEventsSuccess = createAction(
  '[BulkEdit] Emit Protective Device Triggered Events Success'
);

//#endregion

// Emit triggered events to the host application after a successful batch apply
export const emitBulkCableTriggeredEvents = createAction(
  '[BulkEdit] Emit Bulk Cable Triggered Events',
  props<{ eventIds: string[] }>()
);
export const emitBulkCableTriggeredEventsSuccess = createAction('[BulkEdit] Emit Bulk Cable Triggered Events Success');

// Emit triggered events to the host application after a successful batch apply
export const emitBulkLoadTriggeredEvents = createAction(
  '[BulkEdit] Emit Bulk Load Triggered Events',
  props<{ eventIds: string[] }>()
);
export const emitBulkLoadTriggeredEventsSuccess = createAction('[BulkEdit] Emit Bulk Load Triggered Events Success');

// Bulk distribution boards actions
export const getBulkDistributionBoards = createAction(
  '[BulkEdit] Get Bulk Distribution Boards',
  props<{ projectId: string; loadIds?: string[] | null }>()
);
export const getBulkDistributionBoardsSuccess = createAction(
  '[BulkEdit] Get Bulk Distribution Boards Success',
  props<{ distributionBoards: DisplayableViewDistributionBoard[] }>()
);
export const getBulkDistributionBoardsFailure = createAction(
  '[BulkEdit] Get Bulk Distribution Boards Failure',
  props<{ error: any }>()
);
export const batchUpdateDistributionBoards = createAction(
  '[BulkEdit] Batch Update Distribution Boards',
  props<{ projectId: string; distributionBoards: ViewDistributionBoard[]; patch: ViewDistributionBoardPatch }>()
);
export const batchUpdateDistributionBoardsSuccess = createAction(
  '[BulkEdit] Batch Update Distribution Boards Success',
  props<{ response: BatchUpdateDistributionBoardsResponse }>()
);
export const batchUpdateDistributionBoardsFailure = createAction(
  '[BulkEdit] Batch Update Distribution Boards Failure',
  props<{ error: any }>()
);
export const batchApplyDistributionBoards = createAction(
  '[BulkEdit] Batch Apply Distribution Boards',
  props<{ projectId: string; proposedStates: DisplayableDistributionBoard[] }>()
);
export const batchApplyDistributionBoardsSuccess = createAction(
  '[BulkEdit] Batch Apply Distribution Boards Success',
  props<{ response: ApplyResponseForMultipleDistributionBoards }>()
);
export const batchApplyDistributionBoardsFailure = createAction(
  '[BulkEdit] Batch Apply Distribution Boards Failure',
  props<{ error: any }>()
);
export const updateBulkDistributionBoardRow = createAction(
  '[BulkEdit] Update Bulk Distribution Board Row',
  props<{ distributionBoardId: string; changes: Partial<DisplayableViewDistributionBoard> }>()
);
export const getRowBulkDistributionOptionsWithCurrentState = createAction(
  '[BulkEdit] Get Row Bulk Distribution Options With Current State',
  props<{ projectId: string; distributionBoardId: string; stateHash: string; currentState: any }>()
);
export const getRowBulkDistributionOptionsWithCurrentStateSuccess = createAction(
  '[BulkEdit] Get Row Bulk Distribution Options With Current State Success',
  props<{ distributionBoardId: string; stateHash: string; options: any }>()
);
export const getRowBulkDistributionOptionsWithCurrentStateFailure = createAction(
  '[BulkEdit] Get Row Bulk Distribution Options With Current State Failure',
  props<{ distributionBoardId: string; error: any }>()
);

export const emitBulkDistributionBoardTriggeredEvents = createAction(
  '[BulkEdit] Emit Bulk Distribution Board Triggered Events',
  props<{ eventIds: string[] }>()
);
export const emitBulkDistributionBoardTriggeredEventsSuccess = createAction(
  '[BulkEdit] Emit Bulk Distribution Board Triggered Events Success'
);
