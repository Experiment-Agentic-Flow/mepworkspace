import { Regulation } from '@hcworkspace/electricaldomain/common/data-access';
import { BulkEditEntity } from './bulkedit.models';
import { bulkEditAdapter, BulkEditPartialState, initialBulkEditState } from './bulkedit.reducer';
import * as BulkEditSelectors from './bulkedit.selectors';

describe('BulkEdit Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getBulkEditId = (it: BulkEditEntity) => it.id;
  const createBulkEditEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    }) as BulkEditEntity;

  let state: BulkEditPartialState;

  beforeEach(() => {
    state = {
      bulkEdit: bulkEditAdapter.setAll(
        [createBulkEditEntity('PRODUCT-AAA'), createBulkEditEntity('PRODUCT-BBB'), createBulkEditEntity('PRODUCT-CCC')],
        {
          ...initialBulkEditState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('BulkEdit Selectors', () => {
    it('selectAllBulkEdit() should return the list of BulkEdit', () => {
      const results = BulkEditSelectors.selectAllBulkEdit(state);
      const selId = getBulkEditId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectEntity() should return the selected Entity', () => {
      const result = BulkEditSelectors.selectEntity(state) as BulkEditEntity;
      const selId = getBulkEditId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectBulkEditLoaded() should return the current "loaded" status', () => {
      const result = BulkEditSelectors.selectBulkEditLoaded(state);

      expect(result).toBe(true);
    });

    it('selectBulkEditError() should return the current "error" state', () => {
      const result = BulkEditSelectors.selectBulkEditError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });

  describe('protective device selectors', () => {
    beforeEach(() => {
      state = {
        bulkEdit: bulkEditAdapter.setAll(
          [createBulkEditEntity('PRODUCT-AAA'), createBulkEditEntity('PRODUCT-BBB')],
          {
            ...initialBulkEditState,
            loaded: true,
            bulkProtectiveDevices: [
              {
                ownerId: 'owner-1',
                locationId: 'loc-1',
                displayableOwnerName: 'Owner 1',
                protectedComponentName: 'Component 1',
              },
              {
                ownerId: 'owner-2',
                locationId: 'loc-2',
                displayableOwnerName: 'Owner 2',
                protectedComponentName: 'Component 2',
              },
            ],
            bulkProtectiveDevicesLoaded: true,
            bulkProtectiveDevicesError: 'protective device error',
            protectiveDeviceRowOptions: {
              'owner-1': {
                ownerId: 'owner-1',
                stateHash: 'hash-1',
                options: { ocpd: { hasRcd: true, hasAfdd: false } },
                loading: false,
                error: null,
              },
            },
            batchUpdatingProtectiveDevices: true,
            batchApplyingProtectiveDevices: true,
            batchApplyErrorProtectiveDevices: 'apply protective error',
            batchApplyResponseProtectiveDevices: {
              success: true,
              errors: [],
              eventIds: [],
              warningsByProtectiveDeviceId: {},
              errorsByProtectiveDeviceId: {},
              updatedProtectiveDeviceIds: ['pd-1'],
              failedProtectiveDeviceIds: [],
            },
            modifiedProtectiveDeviceKeys: ['owner-1|loc-1'],
            regulation: Regulation.Vde2023,
          }
        ),
      };
    });

    it('selectBulkProtectiveDevices() should return the list of protective devices', () => {
      const results = BulkEditSelectors.selectBulkProtectiveDevices(state);

      expect(results.length).toBe(2);
      expect(results[0].ownerId).toBe('owner-1');
      expect(results[1].locationId).toBe('loc-2');
    });

    it('selectBulkProtectiveDevicesLoaded() should return the protective-device loaded status', () => {
      const result = BulkEditSelectors.selectBulkProtectiveDevicesLoaded(state);

      expect(result).toBe(true);
    });

    it('selectBulkProtectiveDevicesError() should return the protective-device error', () => {
      const result = BulkEditSelectors.selectBulkProtectiveDevicesError(state);

      expect(result).toBe('protective device error');
    });

    it('selectProtectiveDeviceRowOptions() should return the row options map', () => {
      const result = BulkEditSelectors.selectProtectiveDeviceRowOptions(state);

      expect(result['owner-1']).toEqual({
        ownerId: 'owner-1',
        stateHash: 'hash-1',
        options: { ocpd: { hasRcd: true, hasAfdd: false } },
        loading: false,
        error: null,
      });
    });

    it('selectRowOptionsForProtectiveDevice() should return options for the requested owner', () => {
      const selector = BulkEditSelectors.selectRowOptionsForProtectiveDevice('owner-1');
      const result = selector(state);

      expect(result).toEqual({
        ownerId: 'owner-1',
        stateHash: 'hash-1',
        options: { ocpd: { hasRcd: true, hasAfdd: false } },
        loading: false,
        error: null,
      });
    });

    it('selectRowOptionsForProtectiveDevice() should return null when owner is missing', () => {
      const selector = BulkEditSelectors.selectRowOptionsForProtectiveDevice('missing-owner');
      const result = selector(state);

      expect(result).toBeNull();
    });

    it('selectBulkProtectiveDeviceByKey() should return the matching protective device', () => {
      const selector = BulkEditSelectors.selectBulkProtectiveDeviceByKey('owner-2', 'loc-2');
      const result = selector(state);

      expect(result?.displayableOwnerName).toBe('Owner 2');
      expect(result?.protectedComponentName).toBe('Component 2');
    });

    it('selectBulkProtectiveDeviceByKey() should return null when the key is missing', () => {
      const selector = BulkEditSelectors.selectBulkProtectiveDeviceByKey('owner-x', 'loc-x');
      const result = selector(state);

      expect(result).toBeNull();
    });

    it('selectBatchUpdatingProtectiveDevices() should return the protective-device batch updating status', () => {
      const result = BulkEditSelectors.selectBatchUpdatingProtectiveDevices(state);

      expect(result).toBe(true);
    });

    it('selectBatchApplyingProtectiveDevices() should return the protective-device batch applying status', () => {
      const result = BulkEditSelectors.selectBatchApplyingProtectiveDevices(state);

      expect(result).toBe(true);
    });

    it('selectBatchApplyErrorProtectiveDevices() should return the protective-device batch apply error', () => {
      const result = BulkEditSelectors.selectBatchApplyErrorProtectiveDevices(state);

      expect(result).toBe('apply protective error');
    });

    it('selectBatchApplyResponseProtectiveDevices() should return the protective-device batch apply response', () => {
      const result = BulkEditSelectors.selectBatchApplyResponseProtectiveDevices(state);

      expect(result?.updatedProtectiveDeviceIds).toEqual(['pd-1']);
    });

    it('selectModifiedProtectiveDeviceKeys() should return the modified protective-device keys', () => {
      const result = BulkEditSelectors.selectModifiedProtectiveDeviceKeys(state);

      expect(result).toEqual(['owner-1|loc-1']);
    });
    it('selectRegulation() should return the regulation', () => {
      const result = BulkEditSelectors.selectRegulation(state);

      expect(result).toEqual(Regulation.Vde2023);
    });
  });
});
