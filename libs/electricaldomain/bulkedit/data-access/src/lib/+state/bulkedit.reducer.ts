import { EntityAdapter, EntityState, createEntityAdapter } from '@ngrx/entity';
import { Action, createReducer, on } from '@ngrx/store';
import * as BulkEditActions from './bulkedit.actions';
import {
  ApplyResponseForMultipleCables,
  ApplyResponseForMultipleLoads,
  ApplyResponseForMultipleProtectiveDevices,
  ApplyResponseForMultipleBoards,
  BulkEditCableRowOptions,
  BulkEditEntity,
  BulkEditExtraInfo,
  BulkEditLoadRowOptions,
  BulkEditDistributionBoardRowOptions,
  BulkEditProtectiveDeviceRowOptions,
  CustomColumn,
  DisplayableDeviceCombination,
  DisplayableViewCable,
  DisplayableViewLoad,
  DisplayableViewDistributionBoard,
} from './bulkedit.models';
import { Regulation } from '@hcworkspace/electricaldomain/common/data-access';

export const BULKEDIT_FEATURE_KEY = 'bulkEdit';

export interface BulkEditState extends EntityState<BulkEditEntity> {
  selectedId?: string | number; // which BulkEdit record has been selected
  loaded: boolean; // has the BulkEdit list been loaded
  error?: string | null; // last known error (if any)
  waitForFilter?: boolean; // whether we're waiting for the filter to be provided
  waitForExtraInfo?: boolean; // whether we're waiting for the extra info to be provided
  bulkCables: DisplayableViewCable[];
  bulkCablesLoaded: boolean;
  bulkCablesError?: string | null;

  // Per-row cached cable options, keyed by cable ID
  rowOptions: { [cableId: string]: BulkEditCableRowOptions };

  // Batch update state
  batchUpdating: boolean;
  batchUpdateError: string | null;

  // Batch apply state
  batchApplying: boolean;
  batchApplyError?: string | null;
  batchApplyResponse?: ApplyResponseForMultipleCables | null;

  // Batch apply/update state for protective devices
  batchUpdatingProtectiveDevices: boolean;
  batchUpdateProtectiveDevicesError?: string | null;
  batchApplyingProtectiveDevices: boolean;
  batchApplyErrorProtectiveDevices?: string | null;
  batchApplyResponseProtectiveDevices?: ApplyResponseForMultipleProtectiveDevices | null;

  /**
   * Tracks which cables have unsaved changes (modifiedCableIds).
   *
   * - Single edit: The cable you edited is tracked by both updateBulkCableRow and batchUpdateCables (no duplicates).
   * - Multi-edit (in the case of fields like cableType, etc.): Only the cable you directly edited is tracked by updateBulkCableRow,
   *   but batchUpdateCables tracks all affected cables (including those changed by propagation).
   * - Multi-edit (in the case of fields like name/description): All selected cables are tracked by updateBulkCableRow,
   *   but batchUpdateCables is not called.
   *
   * The deduplication (using !state.modifiedCableIds.includes(id)) ensures a cable is only tracked once,
   * even if it was just edited individually before a batch update.
   *
   * Note: for more informaiton please see BulkEditCableComponent -> onRowUpdating
   */
  modifiedCableIds: string[];
  modifiedProtectiveDeviceKeys: string[];

  bulkProtectiveDevices: DisplayableDeviceCombination[];
  bulkProtectiveDevicesLoaded: boolean;
  bulkProtectiveDevicesError?: string | null;
  protectiveDeviceRowOptions: { [ownerId: string]: BulkEditProtectiveDeviceRowOptions };
  regulation: Regulation | null;

  // Bulk loads
  bulkLoads: DisplayableViewLoad[];
  bulkLoadsLoaded: boolean;
  bulkLoadsError?: string | null;

  // Bulk Distribution Boards
  batchUpdatingDistributionBoards: boolean;
  batchApplyingDistributionBoards: boolean;
  bulkDistributionBoards: DisplayableViewDistributionBoard[];
  bulkDistributionBoardsLoaded: boolean;
  bulkDistributionBoardsError?: string | null;
  batchApplyDistributionBoardsError?: string | null;
  batchApplyDistributionBoardsResponse?: ApplyResponseForMultipleBoards | null;
  modifiedDistributionBoardIds: string[];
  distributionBoardRowOptions: { [distributionBoardId: string]: BulkEditDistributionBoardRowOptions };

  // Per-row cached load options, keyed by load ID
  loadRowOptions: { [loadId: string]: BulkEditLoadRowOptions };

  // Batch update/apply state for loads
  batchUpdatingLoads: boolean;
  batchApplyingLoads: boolean;
  batchApplyLoadsError?: string | null;
  batchApplyLoadsResponse?: ApplyResponseForMultipleLoads | null;

  /**
   * Tracks which loads have unsaved changes (modifiedLoadIds).
   * Accumulates IDs from batchUpdateLoads actions; reset on getBulkLoadsSuccess.
   */
  modifiedLoadIds: string[];

  //additionalInfo?: AdditionalInformation[];
  extraInfo?: BulkEditExtraInfo;

  extraColumns?: CustomColumn[] | undefined;

  extraColumnsValues?: Record<string, Record<string, any>>;
}

export interface BulkEditPartialState {
  readonly [BULKEDIT_FEATURE_KEY]: BulkEditState;
}

export const bulkEditAdapter: EntityAdapter<BulkEditEntity> = createEntityAdapter<BulkEditEntity>();

export const initialBulkEditState: BulkEditState = bulkEditAdapter.getInitialState({
  // set initial required properties
  loaded: false,
  bulkCables: [],
  bulkCablesLoaded: false,
  rowOptions: {},
  batchUpdating: false,
  batchUpdateError: null,
  batchApplying: false,
  batchApplyError: null,
  batchApplyResponse: null,
  modifiedCableIds: [],
  bulkProtectiveDevices: [],
  bulkProtectiveDevicesLoaded: false,
  bulkProtectiveDevicesError: null,
  protectiveDeviceRowOptions: {},
  bulkLoads: [],
  bulkLoadsLoaded: false,
  bulkLoadsError: null,
  loadRowOptions: {},
  batchUpdatingLoads: false,
  batchApplyingLoads: false,
  batchApplyLoadsError: null,
  batchApplyLoadsResponse: null,
  modifiedLoadIds: [],
  modifiedProtectiveDeviceKeys: [],
  batchUpdatingProtectiveDevices: false,
  batchApplyingProtectiveDevices: false,
  batchApplyErrorProtectiveDevices: null,
  batchApplyResponseProtectiveDevices: null,
  waitForFilter: false,
  waitForExtraInfo: false,
  regulation: null,
  bulkDistributionBoards: [],
  bulkDistributionBoardsLoaded: false,
  batchUpdatingDistributionBoards: false,
  batchApplyingDistributionBoards: false,
  batchApplyDistributionBoardsError: null,
  batchApplyDistributionBoardsResponse: null,
  modifiedDistributionBoardIds: [],
  distributionBoardRowOptions: {},
});

const reducer = createReducer(
  initialBulkEditState,
  on(BulkEditActions.initBulkEdit, (state) => ({ ...state, loaded: false, error: null })),
  on(BulkEditActions.loadBulkEditSuccess, (state, { bulkEdit }) =>
    bulkEditAdapter.setAll(bulkEdit, { ...state, loaded: true })
  ),
  on(BulkEditActions.loadBulkEditFailure, (state, { error }) => ({ ...state, error })),

  // Bulk cables
  on(BulkEditActions.getBulkCables, (state) => ({
    ...state,
    bulkCablesLoaded: false,
    bulkCablesError: null,
  })),
  on(BulkEditActions.getBulkCablesSuccess, (state, { cables }) => ({
    ...state,
    bulkCables: cables,
    bulkCablesLoaded: true,
    modifiedCableIds: [], // reset on fresh load
  })),
  on(BulkEditActions.getBulkCablesFailure, (state, { error }) => ({
    ...state,
    bulkCablesLoaded: true,
    bulkCablesError: error,
  })),

  // Row options with current state
  on(BulkEditActions.getRowCableOptionsWithCurrentState, (state, { cableId }) => ({
    ...state,
    rowOptions: {
      ...state.rowOptions,
      [cableId]: {
        cableId,
        // stateHash is intentionally NOT updated here — preserved from last success
        stateHash: state.rowOptions[cableId]?.stateHash ?? null,
        options: state.rowOptions[cableId]?.options ?? null,
        loading: true,
        error: null,
      },
    },
  })),
  on(BulkEditActions.getRowCableOptionsWithCurrentStateSuccess, (state, { cableId, stateHash, options }) => ({
    ...state,
    rowOptions: {
      ...state.rowOptions,
      [cableId]: {
        cableId,
        // stateHash is updated only on success, when we have fresh options
        stateHash,
        options,
        loading: false,
        error: null,
      },
    },
  })),
  on(BulkEditActions.getRowCableOptionsWithCurrentStateFailure, (state, { cableId, error }) => ({
    ...state,
    rowOptions: {
      ...state.rowOptions,
      [cableId]: {
        ...state.rowOptions[cableId],
        loading: false,
        error,
      },
    },
  })),

  // Update a single cable row in the bulkCables array after a cell edit
  on(BulkEditActions.updateBulkCableRow, (state, { cableId, changes }) => ({
    ...state,
    bulkCables: state.bulkCables.map((cable) => (cable.id === cableId ? { ...cable, ...changes } : cable)),
    modifiedCableIds: state.modifiedCableIds.includes(cableId)
      ? state.modifiedCableIds // already tracked
      : [...state.modifiedCableIds, cableId],
  })),

  // Batch update
  on(BulkEditActions.batchUpdateCables, (state, { cables }) => {
    const batchIds = cables
      .map((c) => c.id)
      .filter((id): id is string => id != null && !state.modifiedCableIds.includes(id));

    return {
      ...state,
      batchUpdating: true,
      batchUpdateError: null,
      modifiedCableIds: [...state.modifiedCableIds, ...batchIds],
    };
  }),
  // Batch update: replace each cable's state with the server response
  on(BulkEditActions.batchUpdateCablesSuccess, (state, { response }) => {
    const updatedCables = state.bulkCables.map((cable) => {
      const result = response.results.find((r) => r.cableId === cable.id);
      if (result?.currentState) {
        // Server returned the updated DisplayableViewCable — use it
        return result.currentState;
      }
      // No result for this cable — keep as-is
      return cable;
    });

    // Invalidate rowOptions for all cables that were updated,
    // because the server may have coerced dependent fields
    const updatedRowOptions = { ...state.rowOptions };
    for (const result of response.results) {
      if (updatedRowOptions[result.cableId]) {
        updatedRowOptions[result.cableId] = {
          cableId: result.cableId,
          stateHash: null,
          options: null,
          loading: false,
          error: null,
        };
      }
    }

    return {
      ...state,
      batchUpdating: false,
      batchUpdateError: null,
      bulkCables: updatedCables,
      rowOptions: updatedRowOptions,
    };
  }),
  on(BulkEditActions.batchUpdateCablesFailure, (state, { error }) => ({
    ...state,
    batchUpdating: false,
    batchUpdateError: error,
  })),

  // Batch apply
  on(BulkEditActions.batchApplyCables, (state) => ({
    ...state,
    batchApplying: true,
    batchApplyError: null,
    batchApplyResponse: null,
  })),
  on(BulkEditActions.batchApplyCablesSuccess, (state, { response }) => ({
    ...state,
    batchApplying: false,
    batchApplyResponse: response,
    modifiedCableIds: [], // reset after successful apply
  })),
  on(BulkEditActions.batchApplyCablesFailure, (state, { error }) => ({
    ...state,
    batchApplying: false,
    batchApplyError: error,
  })),
  on(BulkEditActions.waitForFilter, (state) => ({
    ...state,
    waitForFilter: true,
    loaded: false,
  })),
  on(BulkEditActions.waitForFilterCompleted, (state) => ({
    ...state,
    waitForFilter: false,
    loaded: true,
  })),

  on(BulkEditActions.waitForExtraInfo, (state) => ({
    ...state,
    waitForExtraInfo: true,
    extraColumns: undefined,
    extraColumnsValues: undefined,
  })),

  on(BulkEditActions.waitForExtraInfoCompleted, (state) => ({
    ...state,
    waitForExtraInfo: false,
  })),

  //#region Bulk protective devices reducers

  on(BulkEditActions.getBulkProtectiveDevices, (state) => ({
    ...state,
    bulkProtectiveDevicesLoaded: false,
    bulkProtectiveDevicesError: null,
    regulation: null,
  })),
  on(BulkEditActions.getBulkProtectiveDevicesSuccess, (state, { response }) => ({
    ...state,
    bulkProtectiveDevices: response.devices,
    regulation: response.regulation,
    bulkProtectiveDevicesLoaded: true,
    modifiedProtectiveDeviceKeys: [],
  })),
  on(BulkEditActions.getBulkProtectiveDevicesFailure, (state, { error }) => ({
    ...state,
    bulkProtectiveDevicesLoaded: true,
    bulkProtectiveDevicesError: error,
  })),

  on(BulkEditActions.updateBulkProtectiveDeviceRow, (state, { targetRows, changes }) => ({
    ...state,
    // Using a Set keeps lookup O(1) during the map pass.
    bulkProtectiveDevices: (() => {
      const targetSet = new Set(targetRows.map((row) => `${row.ownerId}|${row.locationId}`));
      return state.bulkProtectiveDevices.map((device) => {
        const key = `${device.ownerId}|${device.locationId}`;
        return targetSet.has(key) ? { ...device, ...changes } : device;
      });
    })(),
    modifiedProtectiveDeviceKeys: [
      ...state.modifiedProtectiveDeviceKeys,
      ...targetRows
        .map((row) => `${row.ownerId}|${row.locationId}`)
        .filter((key) => !state.modifiedProtectiveDeviceKeys.includes(key)),
    ],
  })),

  on(BulkEditActions.bulkChangeDeviceRowSuccess, (state, { ownerId, locationId, deviceCombinationEntity }) => {
    const modifiedKey = `${ownerId}|${locationId}`;
    const updatedDevices = state.bulkProtectiveDevices.map((device) =>
      device.ownerId?.toString() === ownerId && device.locationId === locationId
        ? {
            ...device,
            ...deviceCombinationEntity.currentState,
            hasRcd: deviceCombinationEntity.options?.ocpd?.hasRcd,
            hasAfdd: deviceCombinationEntity.options?.ocpd?.hasAfdd,
            error: null,
          } // update with new state from server
        : device
    );

    return {
      ...state,
      bulkProtectiveDevices: updatedDevices,
      bulkChangingDevices: false,
      modifiedProtectiveDeviceKeys: state.modifiedProtectiveDeviceKeys.includes(modifiedKey)
        ? state.modifiedProtectiveDeviceKeys
        : [...state.modifiedProtectiveDeviceKeys, modifiedKey],
    };
  }),

  on(BulkEditActions.bulkChangeDeviceRowFailure, (state, { ownerId, locationId, error }) => ({
    ...state,
    bulkChangingDevices: false,
  })),

  on(BulkEditActions.batchUpdateProtectiveDevices, (state, { devices }) => {
    const batchKeys = devices
      .map((d) => `${d.ownerId}|${d.locationId}`)
      .filter((key) => !state.modifiedProtectiveDeviceKeys.includes(key));

    return {
      ...state,
      batchUpdatingProtectiveDevices: true,
      modifiedProtectiveDeviceKeys: [...state.modifiedProtectiveDeviceKeys, ...batchKeys],
    };
  }),
  on(BulkEditActions.batchUpdateProtectiveDevicesSuccess, (state, { response }) => {
    const updatedDevices = state.bulkProtectiveDevices.map((device) => {
      const result = response.results.find(
        (r) => r.currentState?.ownerId === device.ownerId && r.currentState?.locationId === device.locationId
      );
      if (!result?.currentState) {
        return device;
      }
      return {
        ...result.currentState,
        rcdOptions: result.currentState.rcdOptions ?? device.rcdOptions,
        ocpdOptions: result.currentState.ocpdOptions ?? device.ocpdOptions,
        afddOptions: result.currentState.afddOptions ?? device.afddOptions,
      };
    });

    return {
      ...state,
      batchUpdatingProtectiveDevices: false,
      bulkProtectiveDevices: updatedDevices,
    };
  }),
  on(BulkEditActions.batchUpdateProtectiveDevicesFailure, (state, { error }) => ({
    ...state,
    batchUpdatingProtectiveDevices: false,
    batchUpdateProtectiveDevicesError: error,
  })),

  on(BulkEditActions.batchApplyProtectiveDevices, (state) => ({
    ...state,
    batchApplyingProtectiveDevices: true,
    batchApplyErrorProtectiveDevices: null,
    batchApplyResponseProtectiveDevices: null,
  })),

  on(BulkEditActions.batchApplyProtectiveDevicesSuccess, (state, { response }) => ({
    ...state,
    batchApplyingProtectiveDevices: false,
    batchApplyResponseProtectiveDevices: response,
    modifiedProtectiveDeviceKeys: [], // reset after successful apply
  })),

  on(BulkEditActions.batchApplyProtectiveDevicesFailure, (state, { error }) => ({
    ...state,
    batchApplyingProtectiveDevices: false,
    batchApplyErrorProtectiveDevices: error,
  })),

  //#endregion

  // Bulk loads
  on(BulkEditActions.getBulkLoads, (state) => ({
    ...state,
    bulkLoadsLoaded: false,
    bulkLoadsError: null,
  })),
  on(BulkEditActions.getBulkLoadsSuccess, (state, { loads }) => ({
    ...state,
    bulkLoads: loads,
    bulkLoadsLoaded: true,
    modifiedLoadIds: [], // reset on fresh load
  })),
  on(BulkEditActions.getBulkLoadsFailure, (state, { error }) => ({
    ...state,
    bulkLoadsLoaded: true,
    bulkLoadsError: error,
  })),

  // Load row options with current state
  on(BulkEditActions.getRowLoadOptionsWithCurrentState, (state, { loadId }) => ({
    ...state,
    loadRowOptions: {
      ...state.loadRowOptions,
      [loadId]: {
        loadId,
        stateHash: state.loadRowOptions[loadId]?.stateHash ?? null,
        options: state.loadRowOptions[loadId]?.options ?? null,
        loading: true,
        error: null,
      },
    },
  })),
  on(BulkEditActions.getRowLoadOptionsWithCurrentStateSuccess, (state, { loadId, stateHash, options }) => ({
    ...state,
    loadRowOptions: {
      ...state.loadRowOptions,
      [loadId]: {
        loadId,
        stateHash,
        options,
        loading: false,
        error: null,
      },
    },
  })),
  on(BulkEditActions.getRowLoadOptionsWithCurrentStateFailure, (state, { loadId, error }) => ({
    ...state,
    loadRowOptions: {
      ...state.loadRowOptions,
      [loadId]: {
        ...state.loadRowOptions[loadId],
        loading: false,
        error,
      },
    },
  })),

  on(BulkEditActions.updateBulkLoadRow, (state, { loadId, changes }) => ({
    ...state,
    bulkLoads: state.bulkLoads.map((load) => (load.id === loadId ? applyLoadRowChanges(load, changes) : load)),
    modifiedLoadIds: state.modifiedLoadIds.includes(loadId)
      ? state.modifiedLoadIds // already tracked
      : [...state.modifiedLoadIds, loadId],
  })),

  // Batch update for loads
  on(BulkEditActions.batchUpdateLoads, (state, { loads }) => {
    const batchIds = loads
      .map((l) => l.id)
      .filter((id): id is string => id != null && !state.modifiedLoadIds.includes(id as string));

    return {
      ...state,
      batchUpdatingLoads: true,
      batchUpdateError: null,
      modifiedLoadIds: [...state.modifiedLoadIds, ...batchIds],
    };
  }),
  // Batch update: replace each load's state with the server response
  on(BulkEditActions.batchUpdateLoadsSuccess, (state, { response }) => {
    const updatedLoads = state.bulkLoads.map((load) => {
      const result = response.results.find((r) => r.loadId === load.id);
      if (result?.currentState) {
        const currentChanged = result.currentState.loading?.current !== load.loading?.current;
        return {
          ...result.currentState,
          displayableLoading: {
            ...load.displayableLoading,
            ...result.currentState.displayableLoading,
            ...(currentChanged && { currentIsCalculated: false }),
          },
        };
      }
      return load;
    });

    // Invalidate loadRowOptions for all loads that were updated,
    // because the server may have coerced dependent fields
    const updatedLoadRowOptions = { ...state.loadRowOptions };
    for (const result of response.results) {
      if (updatedLoadRowOptions[result.loadId]) {
        updatedLoadRowOptions[result.loadId] = {
          loadId: result.loadId,
          stateHash: null,
          options: null,
          loading: false,
          error: null,
        };
      }
    }

    return {
      ...state,
      batchUpdatingLoads: false,
      batchUpdateError: null,
      bulkLoads: updatedLoads,
      loadRowOptions: updatedLoadRowOptions,
    };
  }),
  on(BulkEditActions.batchUpdateLoadsFailure, (state, { error }) => ({
    ...state,
    batchUpdatingLoads: false,
    batchUpdateError: error,
  })),

  // Batch calculate current: lock the grid and track modified IDs
  on(BulkEditActions.batchCalculateCurrent, (state, { request }) => {
    const batchIds = request.items
      .map((item) => item.loadId)
      .filter((id): id is string => id != null && !state.modifiedLoadIds.includes(id));

    return {
      ...state,
      batchUpdatingLoads: true,
      batchUpdateError: null,
      modifiedLoadIds: [...state.modifiedLoadIds, ...batchIds],
    };
  }),

  // Batch calculate current success: update loading.current, displayableTruePower, and unlock
  on(BulkEditActions.batchCalculateCurrentSuccess, (state, { response, requestItems }) => {
    const updatedLoads = state.bulkLoads.map((load) => {
      const result = response.results.find((r) => r.loadId === load.id);
      const pendingItem = requestItems.find((item) => item.loadId === load.id);
      if (result) {
        return {
          ...load,
          loading: {
            ...load.loading,
            current: result.currentValue, // full precision stays here
          },
          displayableLoading: {
            ...load.displayableLoading,
            currentIsCalculated: true,
          },
          ...(pendingItem != null && {
            displayableTruePower: {
              ...load.displayableTruePower,
              calculatedTruePowerValue: pendingItem.truePower,
              calculatedTruePowerDisplayValue: pendingItem.truePower,
            },
          }),
        } as DisplayableViewLoad;
      }
      return load;
    });

    return {
      ...state,
      batchUpdatingLoads: false,
      bulkLoads: updatedLoads,
    };
  }),

  on(BulkEditActions.batchCalculateCurrentFailure, (state, { error }) => ({
    ...state,
    batchUpdatingLoads: false,
    batchUpdateError: error,
  })),

  // Batch apply for loads
  on(BulkEditActions.batchApplyLoads, (state) => ({
    ...state,
    batchApplyingLoads: true,
    batchApplyLoadsError: null,
    batchApplyLoadsResponse: null,
  })),
  on(BulkEditActions.batchApplyLoadsSuccess, (state, { response }) => ({
    ...state,
    batchApplyingLoads: false,
    batchApplyLoadsResponse: response,
    modifiedLoadIds: [], // reset after successful apply
  })),
  on(BulkEditActions.batchApplyLoadsFailure, (state, { error }) => ({
    ...state,
    batchApplyingLoads: false,
    batchApplyLoadsError: error,
  })),

  on(BulkEditActions.updateExtraInfo, (state, { ExtraInfo }) => ({
    ...state,
    extraInfo: {
      ...state.extraInfo,
      ...ExtraInfo,
    },
  })),
  // Bulk distribution boards
  on(BulkEditActions.getBulkDistributionBoards, (state) => ({
    ...state,
    bulkDistributionBoardsLoaded: false,
    bulkDistributionBoardsError: null,
  })),
  on(BulkEditActions.getBulkDistributionBoardsSuccess, (state, { distributionBoards }) => ({
    ...state,
    bulkDistributionBoards: distributionBoards,
    bulkDistributionBoardsLoaded: true,
    modifiedDistributionBoardIds: [],
  })),
  on(BulkEditActions.getBulkDistributionBoardsFailure, (state, { error }) => ({
    ...state,
    bulkDistributionBoardsLoaded: true,
    bulkDistributionBoardsError: error,
  })),

  on(BulkEditActions.getRowBulkDistributionOptionsWithCurrentState, (state, { distributionBoardId }) => ({
    ...state,
    distributionBoardRowOptions: {
      ...state.distributionBoardRowOptions,
      [distributionBoardId]: {
        distributionBoardId,
        stateHash: state.distributionBoardRowOptions[distributionBoardId]?.stateHash ?? null,
        options: state.distributionBoardRowOptions[distributionBoardId]?.options ?? null,
        loading: true,
        error: null,
      },
    },
  })),
  on(
    BulkEditActions.getRowBulkDistributionOptionsWithCurrentStateSuccess,
    (state, { distributionBoardId, stateHash, options }) => ({
      ...state,
      distributionBoardRowOptions: {
        ...state.distributionBoardRowOptions,
        [distributionBoardId]: {
          distributionBoardId,
          stateHash,
          options,
          loading: false,
          error: null,
        },
      },
    })
  ),
  on(BulkEditActions.getRowBulkDistributionOptionsWithCurrentStateFailure, (state, { distributionBoardId, error }) => ({
    ...state,
    distributionBoardRowOptions: {
      ...state.distributionBoardRowOptions,
      [distributionBoardId]: {
        ...state.distributionBoardRowOptions[distributionBoardId],
        loading: false,
        error,
      },
    },
  })),

  on(BulkEditActions.updateBulkDistributionBoardRow, (state, { distributionBoardId, changes }) => ({
    ...state,
    bulkDistributionBoards: state.bulkDistributionBoards.map((distributionBoard) =>
      distributionBoard.id === distributionBoardId ? { ...distributionBoard, ...changes } : distributionBoard
    ),
    modifiedDistributionBoardIds: state.modifiedDistributionBoardIds.includes(distributionBoardId)
      ? state.modifiedDistributionBoardIds
      : [...state.modifiedDistributionBoardIds, distributionBoardId],
  })),

  on(BulkEditActions.updateExtraColumns, (state, { Columns }) => ({
    ...state,
    extraColumns: Columns,
  })),
  on(BulkEditActions.updateExtraColumnsValues, (state, { values }) => ({
    ...state,
    extraColumnsValues: values,
  })),
  on(BulkEditActions.batchUpdateDistributionBoards, (state, { distributionBoards }) => {
    const batchIds = distributionBoards
      .map((distributionBoard) => distributionBoard.id)
      .filter((id): id is string => id != null && !state.modifiedDistributionBoardIds.includes(id));

    return {
      ...state,
      batchUpdatingDistributionBoards: true,
      batchUpdateError: null,
      modifiedDistributionBoardIds: [...state.modifiedDistributionBoardIds, ...batchIds],
    };
  }),

  on(BulkEditActions.batchUpdateDistributionBoardsSuccess, (state, { response }) => {
    const updatedDistributionBoards = state.bulkDistributionBoards.map((db) => {
      const result = response.results.find((r) => r.boardId === db.id);
      if (result?.currentState) {
        return result.currentState;
      }
      return db;
    });

    // Invalidate loadRowOptions for all loads that were updated,
    // because the server may have coerced dependent fields
    const updatedDistributionBoardOptions = { ...state.distributionBoardRowOptions };
    for (const result of response.results) {
      if (updatedDistributionBoardOptions[result.boardId]) {
        updatedDistributionBoardOptions[result.boardId] = {
          distributionBoardId: result.boardId,
          stateHash: null,
          options: null,
          loading: false,
          error: null,
        };
      }
    }

    return {
      ...state,
      batchUpdatingDistributionBoards: false,
      batchUpdateError: null,
      bulkDistributionBoards: updatedDistributionBoards,
      distributionBoardRowOptions: updatedDistributionBoardOptions,
    };
  }),

  on(BulkEditActions.batchUpdateDistributionBoardsFailure, (state, { error }) => ({
    ...state,
    batchUpdatingDistributionBoards: false,
    batchUpdateError: error,
  })),
  on(BulkEditActions.batchApplyDistributionBoards, (state) => ({
    ...state,
    batchApplyingDistributionBoards: true,
    batchApplyDistributionBoardsError: null,
    batchApplyDistributionBoardsResponse: null,
  })),
  on(BulkEditActions.batchApplyDistributionBoardsSuccess, (state, { response }) => ({
    ...state,
    batchApplyingDistributionBoards: false,
    batchApplyDistributionBoardsResponse: response,
    modifiedDistributionBoardIds: [],
  })),
  on(BulkEditActions.batchApplyDistributionBoardsFailure, (state, { error }) => ({
    ...state,
    batchApplyingDistributionBoards: false,
    batchApplyDistributionBoardsError: error,
  }))
);

export function bulkEditReducer(state: BulkEditState | undefined, action: Action) {
  return reducer(state, action);
}

function applyLoadRowChanges(load: DisplayableViewLoad, changes: Record<string, any>): DisplayableViewLoad {
  let updated = { ...load };

  // Direct top-level fields (name, description, etc.)

  // Destructuring with rest syntax: extract the 'truePower', 'currentIsCalculated', and 'designCurrent' properties from 'changes'
  // into their own variables, and collect ALL remaining properties into 'topLevel' (e.g. name, description).
  const { truePower, currentIsCalculated, designCurrent, ...topLevel } = changes;

  // Spread-merge: create a new object starting with all properties of 'updated' (the load),
  // then overwrite any matching properties with those from 'topLevel'.
  // This applies all "topLevel" field changes (e.g. name, description ) directly onto the load
  // without touching the nested 'truePower' handling below.
  updated = { ...updated, ...topLevel };

  // Nested: truePower → displayableTruePower.calculatedTruePowerDisplayValue
  if ('truePower' in changes) {
    updated = {
      ...updated,
      displayableTruePower: {
        ...updated.displayableTruePower,
        calculatedTruePowerValue: changes['truePower'],
        calculatedTruePowerDisplayValue: changes['truePower'],
      },
    };
  }

  // Nested: currentIsCalculated → displayableLoading.currentIsCalculated
  if ('currentIsCalculated' in changes) {
    updated = {
      ...updated,
      displayableLoading: {
        ...updated.displayableLoading,
        currentIsCalculated: changes['currentIsCalculated'],
      },
    };
  }

  // Nested: designCurrent → loading.current
  if ('designCurrent' in changes) {
    updated = {
      ...updated,
      loading: {
        ...(updated.loading as any),
        current: changes['designCurrent'],
      },
    };
  }

  return updated;
}
