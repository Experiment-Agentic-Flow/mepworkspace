import { Action } from '@ngrx/store';

import * as BulkEditActions from './bulkedit.actions';
import {
  ApplyResponseForMultipleProtectiveDevices,
  BatchUpdateProtectiveDevicesResponse,
  BulkEditEntity,
  BulkEditLoadRowOptions,
  BulkEditProtectiveDeviceRowOptions,
  DisplayableDeviceCombination,
  DisplayableViewLoad,
} from './bulkedit.models';
import { BulkEditState, initialBulkEditState, bulkEditReducer } from './bulkedit.reducer';
import { DeviceCombinationEntity } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

describe('BulkEdit Reducer', () => {
  const createBulkEditEntity = (id: string, name = ''): BulkEditEntity => ({
    id,
    name: name || `name-${id}`,
  });

  const createProtectiveDeviceCombination = (
    ownerId: string,
    locationId: string,
    overrides: Partial<DisplayableDeviceCombination> = {}
  ): DisplayableDeviceCombination => ({
    ownerId,
    locationId,
    displayableOwnerName: `${ownerId}-name`,
    protectedComponentName: `${locationId}-component`,
    ...overrides,
  } as DisplayableDeviceCombination);

  const createProtectiveDeviceRowOptions = (
    ownerId: string,
    overrides: Partial<BulkEditProtectiveDeviceRowOptions> = {}
  ): BulkEditProtectiveDeviceRowOptions => ({
    ownerId,
    stateHash: 'state-hash',
    options: { ocpd: { hasRcd: true, hasAfdd: false } } as BulkEditProtectiveDeviceRowOptions['options'],
    loading: false,
    error: null,
    ...overrides,
  });

  const createDeviceCombinationEntity = (
    currentState: DisplayableDeviceCombination,
    overrides: Partial<DeviceCombinationEntity> = {}
  ): DeviceCombinationEntity => ({
    currentState,
    options: {
      ocpd: {
        hasRcd: currentState.hasRcd ?? true,
        hasAfdd: currentState.hasAfdd ?? false,
      },
    } as DeviceCombinationEntity['options'],
    ...overrides,
  });

  const createBatchUpdateProtectiveDevicesResponse = (
    resultOverrides: Partial<BatchUpdateProtectiveDevicesResponse['results'][number]> = {}
  ): BatchUpdateProtectiveDevicesResponse => ({
    results: [
      {
        ownerId: 'owner-1',
        locationId: 'loc-1',
        currentState: createProtectiveDeviceCombination('owner-1', 'loc-1', { protectedComponentName: 'updated-component' }),
        refusedFields: [],
        validations: [],
        coercedChanges: [],
        ...resultOverrides,
      },
    ],
  });

  const createApplyResponse = (
    overrides: Partial<ApplyResponseForMultipleProtectiveDevices> = {}
  ): ApplyResponseForMultipleProtectiveDevices => ({
    success: true,
    errors: [],
    eventIds: [],
    warningsByProtectiveDeviceId: {},
    errorsByProtectiveDeviceId: {},
    updatedProtectiveDeviceIds: [],
    failedProtectiveDeviceIds: [],
    ...overrides,
  });

  describe('valid BulkEdit actions', () => {
    it('loadBulkEditSuccess should return the list of known BulkEdit', () => {
      const bulkEdit = [createBulkEditEntity('PRODUCT-AAA'), createBulkEditEntity('PRODUCT-zzz')];
      const action = BulkEditActions.loadBulkEditSuccess({ bulkEdit });

      const result: BulkEditState = bulkEditReducer(initialBulkEditState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = bulkEditReducer(initialBulkEditState, action);

      expect(result).toBe(initialBulkEditState);
    });
  });

  describe('protective device actions', () => {
    it('should set loading state when getBulkProtectiveDevices is dispatched', () => {
      const state: BulkEditState = {
        ...initialBulkEditState,
        bulkProtectiveDevicesLoaded: true,
        bulkProtectiveDevicesError: 'previous error',
      };

      const result = bulkEditReducer(
        state,
        BulkEditActions.getBulkProtectiveDevices({ projectId: 'proj-1', filter: null })
      );

      expect(result.bulkProtectiveDevicesLoaded).toBe(false);
      expect(result.bulkProtectiveDevicesError).toBeNull();
    });

    it('should store protective devices and reset modified keys on getBulkProtectiveDevicesSuccess', () => {
      const devices = [createProtectiveDeviceCombination('owner-1', 'loc-1')];
      const state: BulkEditState = {
        ...initialBulkEditState,
        modifiedProtectiveDeviceKeys: ['owner-1|loc-1'],
      };

      const result = bulkEditReducer(state, BulkEditActions.getBulkProtectiveDevicesSuccess({ devices }));

      expect(result.bulkProtectiveDevices).toEqual(devices);
      expect(result.bulkProtectiveDevicesLoaded).toBe(true);
      expect(result.modifiedProtectiveDeviceKeys).toEqual([]);
    });

    it('should store error on getBulkProtectiveDevicesFailure', () => {
      const result = bulkEditReducer(
        initialBulkEditState,
        BulkEditActions.getBulkProtectiveDevicesFailure({ error: 'load failed' })
      );

      expect(result.bulkProtectiveDevicesLoaded).toBe(true);
      expect(result.bulkProtectiveDevicesError).toBe('load failed');
    });

    it('should update matching protective device rows and track modified keys', () => {
      const state: BulkEditState = {
        ...initialBulkEditState,
        bulkProtectiveDevices: [
          createProtectiveDeviceCombination('owner-1', 'loc-1', { protectedComponentName: 'before-1' }),
          createProtectiveDeviceCombination('owner-2', 'loc-2', { protectedComponentName: 'before-2' }),
        ],
      };

      const result = bulkEditReducer(
        state,
        BulkEditActions.updateBulkProtectiveDeviceRow({
          targetRows: [{ ownerId: 'owner-1', locationId: 'loc-1' }],
          changes: { protectedComponentName: 'after-1' },
        })
      );

      expect(result.bulkProtectiveDevices[0].protectedComponentName).toBe('after-1');
      expect(result.bulkProtectiveDevices[1].protectedComponentName).toBe('before-2');
      expect(result.modifiedProtectiveDeviceKeys).toEqual(['owner-1|loc-1']);
    });

    it('should deduplicate modifiedProtectiveDeviceKeys on updateBulkProtectiveDeviceRow', () => {
      const state: BulkEditState = {
        ...initialBulkEditState,
        bulkProtectiveDevices: [createProtectiveDeviceCombination('owner-1', 'loc-1')],
        modifiedProtectiveDeviceKeys: ['owner-1|loc-1'],
      };

      const result = bulkEditReducer(
        state,
        BulkEditActions.updateBulkProtectiveDeviceRow({
          targetRows: [{ ownerId: 'owner-1', locationId: 'loc-1' }],
          changes: { protectedComponentName: 'after-1' },
        })
      );

      expect(result.modifiedProtectiveDeviceKeys).toEqual(['owner-1|loc-1']);
    });

    it('should update device state and track modified key on bulkChangeDeviceRowSuccess', () => {
      const state: BulkEditState = {
        ...initialBulkEditState,
        bulkProtectiveDevices: [
          createProtectiveDeviceCombination('owner-1', 'loc-1', { hasRcd: false, hasAfdd: false }),
        ],
      };
      const updatedState = createProtectiveDeviceCombination('owner-1', 'loc-1', {
        protectedComponentName: 'updated-component',
      });

      const result = bulkEditReducer(
        state,
        BulkEditActions.bulkChangeDeviceRowSuccess({
          ownerId: 'owner-1',
          locationId: 'loc-1',
          deviceCombinationEntity: createDeviceCombinationEntity(updatedState, {
            options: { ocpd: { hasRcd: true, hasAfdd: true } } as DeviceCombinationEntity['options'],
          }),
        })
      );

      expect(result.bulkProtectiveDevices[0].protectedComponentName).toBe('updated-component');
      expect(result.bulkProtectiveDevices[0].hasRcd).toBe(true);
      expect(result.bulkProtectiveDevices[0].hasAfdd).toBe(true);
      expect(result.modifiedProtectiveDeviceKeys).toEqual(['owner-1|loc-1']);
    });

    it('should clear row error on bulkChangeDeviceRowSuccess', () => {
      const state: BulkEditState = {
        ...initialBulkEditState,
        bulkProtectiveDevices: [
          createProtectiveDeviceCombination('owner-1', 'loc-1', { error: 'stale error' } as Partial<DisplayableDeviceCombination>),
        ],
      };

      const result = bulkEditReducer(
        state,
        BulkEditActions.bulkChangeDeviceRowSuccess({
          ownerId: 'owner-1',
          locationId: 'loc-1',
          deviceCombinationEntity: createDeviceCombinationEntity(createProtectiveDeviceCombination('owner-1', 'loc-1')),
        })
      );

      expect((result.bulkProtectiveDevices[0] as DisplayableDeviceCombination & { error?: string | null }).error).toBeNull();
    });

    it('should reset bulkChangingDevices on bulkChangeDeviceRowSuccess', () => {
      const state: BulkEditState = {
        ...initialBulkEditState,
        bulkChangingDevices: true,
        bulkProtectiveDevices: [
          createProtectiveDeviceCombination('owner-1', 'loc-1'),
        ],
      };

      const result = bulkEditReducer(
        state,
        BulkEditActions.bulkChangeDeviceRowSuccess({
          ownerId: 'owner-1',
          locationId: 'loc-1',
          deviceCombinationEntity: createDeviceCombinationEntity(createProtectiveDeviceCombination('owner-1', 'loc-1')),
        })
      );

      expect(result.bulkChangingDevices).toBe(false);
    });

    it('should set bulkChangingDevices to false on bulkChangeDeviceRowFailure', () => {
      const state: BulkEditState = {
        ...initialBulkEditState,
        bulkChangingDevices: true,
      };

      const result = bulkEditReducer(
        state,
        BulkEditActions.bulkChangeDeviceRowFailure({ ownerId: 'owner-1', locationId: 'loc-1', error: 'failed' })
      );

      expect(result.bulkChangingDevices).toBe(false);
    });

    it('should set batchUpdatingProtectiveDevices and append new keys on batchUpdateProtectiveDevices', () => {
      const state: BulkEditState = {
        ...initialBulkEditState,
        modifiedProtectiveDeviceKeys: ['owner-1|loc-1'],
      };
      const devices = [
        createProtectiveDeviceCombination('owner-1', 'loc-1'),
        createProtectiveDeviceCombination('owner-2', 'loc-2'),
      ];

      const result = bulkEditReducer(
        state,
        BulkEditActions.batchUpdateProtectiveDevices({ projectId: 'proj-1', devices, patch: {} })
      );

      expect(result.batchUpdatingProtectiveDevices).toBe(true);
      expect(result.modifiedProtectiveDeviceKeys).toEqual(['owner-1|loc-1', 'owner-2|loc-2']);
    });

    it('should update device rows and invalidate row options on batchUpdateProtectiveDevicesSuccess', () => {
      const state: BulkEditState = {
        ...initialBulkEditState,
        batchUpdatingProtectiveDevices: true,
        bulkProtectiveDevices: [
          createProtectiveDeviceCombination('owner-1', 'loc-1', { protectedComponentName: 'before' }),
          createProtectiveDeviceCombination('owner-2', 'loc-2', { protectedComponentName: 'untouched' }),
        ],
        protectiveDeviceRowOptions: {
          'owner-1|loc-1': createProtectiveDeviceRowOptions('owner-1'),
        },
      };
      const response = createBatchUpdateProtectiveDevicesResponse({
        currentState: createProtectiveDeviceCombination('owner-1', 'loc-1', { protectedComponentName: 'after' }),
      });

      const result = bulkEditReducer(state, BulkEditActions.batchUpdateProtectiveDevicesSuccess({ response }));

      expect(result.batchUpdatingProtectiveDevices).toBe(false);
      expect(result.bulkProtectiveDevices[0].protectedComponentName).toBe('after');
      expect(result.bulkProtectiveDevices[1].protectedComponentName).toBe('untouched');
      expect(result.protectiveDeviceRowOptions['owner-1|loc-1']).toEqual(
        state.protectiveDeviceRowOptions['owner-1|loc-1']
      );
    });

    it('should set batchUpdatingProtectiveDevices to false on batchUpdateProtectiveDevicesFailure', () => {
      const state: BulkEditState = {
        ...initialBulkEditState,
        batchUpdatingProtectiveDevices: true,
      };

      const result = bulkEditReducer(
        state,
        BulkEditActions.batchUpdateProtectiveDevicesFailure({ error: 'failed' })
      );

      expect(result.batchUpdatingProtectiveDevices).toBe(false);
    });

    it('should set protective-device batch apply loading state on batchApplyProtectiveDevices', () => {
      const state: BulkEditState = {
        ...initialBulkEditState,
        batchApplyErrorProtectiveDevices: 'old error',
        batchApplyResponseProtectiveDevices: createApplyResponse({ updatedProtectiveDeviceIds: ['pd-1'] }),
      };

      const result = bulkEditReducer(
        state,
        BulkEditActions.batchApplyProtectiveDevices({ projectId: 'proj-1', proposedStates: [] })
      );

      expect(result.batchApplyingProtectiveDevices).toBe(true);
      expect(result.batchApplyErrorProtectiveDevices).toBeNull();
      expect(result.batchApplyResponseProtectiveDevices).toBeNull();
    });

    it('should store response and reset modified keys on batchApplyProtectiveDevicesSuccess', () => {
      const response = createApplyResponse({ updatedProtectiveDeviceIds: ['pd-1'] });
      const state: BulkEditState = {
        ...initialBulkEditState,
        batchApplyingProtectiveDevices: true,
        modifiedProtectiveDeviceKeys: ['owner-1|loc-1'],
      };

      const result = bulkEditReducer(state, BulkEditActions.batchApplyProtectiveDevicesSuccess({ response }));

      expect(result.batchApplyingProtectiveDevices).toBe(false);
      expect(result.batchApplyResponseProtectiveDevices).toEqual(response);
      expect(result.modifiedProtectiveDeviceKeys).toEqual([]);
    });

    it('should store error on batchApplyProtectiveDevicesFailure', () => {
      const state: BulkEditState = {
        ...initialBulkEditState,
        batchApplyingProtectiveDevices: true,
      };

      const result = bulkEditReducer(
        state,
        BulkEditActions.batchApplyProtectiveDevicesFailure({ error: 'apply failed' })
      );

      expect(result.batchApplyingProtectiveDevices).toBe(false);
      expect(result.batchApplyErrorProtectiveDevices).toBe('apply failed');
    });
  });

  describe('Bulk Loads actions', () => {
    it('getBulkLoads should set bulkLoadsLoaded to false and clear bulkLoadsError', () => {
      // Arrange
      const priorState: BulkEditState = { ...initialBulkEditState, bulkLoadsLoaded: true, bulkLoadsError: 'prior error' };
      const action = BulkEditActions.getBulkLoads({ projectId: 'proj-1' });

      // Act
      const result = bulkEditReducer(priorState, action);

      // Assert
      expect(result.bulkLoadsLoaded).toBe(false);
      expect(result.bulkLoadsError).toBeNull();
    });

    it('getBulkLoadsSuccess should populate bulkLoads and set bulkLoadsLoaded to true', () => {
      // Arrange
      const loads: DisplayableViewLoad[] = [{ id: 'load-1', name: 'Load 1' } as DisplayableViewLoad];
      const action = BulkEditActions.getBulkLoadsSuccess({ loads });

      // Act
      const result = bulkEditReducer(initialBulkEditState, action);

      // Assert
      expect(result.bulkLoads).toEqual(loads);
      expect(result.bulkLoadsLoaded).toBe(true);
      expect(result.bulkLoadsError).toBeNull();
    });

    it('getBulkLoadsFailure should set bulkLoadsLoaded to true and store the error', () => {
      // Arrange
      const action = BulkEditActions.getBulkLoadsFailure({ error: 'fetch failed' });

      // Act
      const result = bulkEditReducer(initialBulkEditState, action);

      // Assert
      expect(result.bulkLoadsLoaded).toBe(true);
      expect(result.bulkLoadsError).toBe('fetch failed');
    });
  });

  describe('Load row options actions', () => {
    it('getRowLoadOptionsWithCurrentState should set loading=true and preserve existing hash and options', () => {
      // Arrange
      const existingEntry: BulkEditLoadRowOptions = {
        loadId: 'load-1',
        stateHash: 'old-hash',
        options: { disconnection: {} } as any,
        loading: false,
      };
      const priorState: BulkEditState = {
        ...initialBulkEditState,
        loadRowOptions: { 'load-1': existingEntry },
      };
      const action = BulkEditActions.getRowLoadOptionsWithCurrentState({
        projectId: 'proj-1',
        loadId: 'load-1',
        stateHash: 'new-hash',
        currentState: {},
      });

      // Act
      const result = bulkEditReducer(priorState, action);

      // Assert
      expect(result.loadRowOptions['load-1'].loading).toBe(true);
      expect(result.loadRowOptions['load-1'].stateHash).toBe('old-hash'); // preserved until success
      expect(result.loadRowOptions['load-1'].options).toEqual(existingEntry.options); // preserved
    });

    it('getRowLoadOptionsWithCurrentStateSuccess should update stateHash and options, loading=false', () => {
      // Arrange
      const options = { disconnection: { disconnectionTime: {} } } as any;
      const action = BulkEditActions.getRowLoadOptionsWithCurrentStateSuccess({
        loadId: 'load-1',
        stateHash: 'hash-xyz',
        options,
      });

      // Act
      const result = bulkEditReducer(initialBulkEditState, action);

      // Assert
      expect(result.loadRowOptions['load-1'].stateHash).toBe('hash-xyz');
      expect(result.loadRowOptions['load-1'].options).toEqual(options);
      expect(result.loadRowOptions['load-1'].loading).toBe(false);
      expect(result.loadRowOptions['load-1'].error).toBeNull();
    });

    it('getRowLoadOptionsWithCurrentStateFailure should set error and loading=false', () => {
      // Arrange
      const priorState: BulkEditState = {
        ...initialBulkEditState,
        loadRowOptions: {
          'load-1': { loadId: 'load-1', stateHash: 'hash-1', options: null, loading: true },
        },
      };
      const action = BulkEditActions.getRowLoadOptionsWithCurrentStateFailure({
        loadId: 'load-1',
        error: 'options error',
      });

      // Act
      const result = bulkEditReducer(priorState, action);

      // Assert
      expect(result.loadRowOptions['load-1'].loading).toBe(false);
      expect(result.loadRowOptions['load-1'].error).toBe('options error');
      expect(result.loadRowOptions['load-1'].stateHash).toBe('hash-1'); // preserved
    });

    it('should keep options from previous row when server omits them on batchUpdateProtectiveDevicesSuccess', () => {
      const rcdOptions = { isExemptFromEarthFaultSelectivityChecks: { available: true } } as DisplayableDeviceCombination['rcdOptions'];
      const ocpdOptions = { isExemptFromEarthFaultSelectivityChecks: { available: false } } as DisplayableDeviceCombination['ocpdOptions'];
      const state: BulkEditState = {
              ...initialBulkEditState,
              batchUpdatingProtectiveDevices: true,
              bulkProtectiveDevices: [
                createProtectiveDeviceCombination('owner-1', 'loc-1', { rcdOptions, ocpdOptions }),
              ],
            };
      const response = createBatchUpdateProtectiveDevicesResponse({
              currentState: createProtectiveDeviceCombination('owner-1', 'loc-1', { rcdOptions: null, ocpdOptions: null }),
            });
      const result = bulkEditReducer(state, BulkEditActions.batchUpdateProtectiveDevicesSuccess({ response }));
      expect(result.bulkProtectiveDevices[0].rcdOptions).toEqual(rcdOptions);
      expect(result.bulkProtectiveDevices[0].ocpdOptions).toEqual(ocpdOptions);
      });
  });
});
