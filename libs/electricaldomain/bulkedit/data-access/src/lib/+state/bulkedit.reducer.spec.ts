import { Action } from '@ngrx/store';

import * as BulkEditActions from './bulkedit.actions';
import {
  ApplyResponseForMultipleProtectiveDevices,
  BatchUpdateProtectiveDevicesResponse,
  BulkEditEntity,
  BulkEditProtectiveDeviceRowOptions,
  DisplayableDeviceCombination,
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

    it('should set bulkChangingDevices to true on bulkChangeDevice', () => {
      const result = bulkEditReducer(
        initialBulkEditState,
        BulkEditActions.bulkChangeDevice({
          projectId: 'proj-1',
          targetRows: [{ ownerId: 'owner-1', locationId: 'loc-1' }],
          deviceType: 0,
          deviceDataId: { manufacturer: 'm', family: 'f', type: 't', protection: 'p' },
          isAutoRating: false,
          rating: 16,
        })
      );

      expect(result.bulkChangingDevices).toBe(true);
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
      expect(result.protectiveDeviceRowOptions['owner-1|loc-1']).toEqual({
        ownerId: 'owner-1',
        stateHash: null,
        options: null,
        loading: false,
      });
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
});
