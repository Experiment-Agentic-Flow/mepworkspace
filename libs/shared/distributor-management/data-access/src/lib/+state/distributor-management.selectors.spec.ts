import { DistributorManagementEntity } from './distributor-management.models';
import { State, distributorManagementAdapter, initialState } from './distributor-management.reducer';
import * as DistributorManagementSelectors from './distributor-management.selectors';

describe('DistributorManagement Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getDistributorManagementId = (it) => it['id'];
  const createDistributorManagementEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as DistributorManagementEntity);

  let state;

  beforeEach(() => {
    state = {
      distributorManagement: distributorManagementAdapter.setAll(
        [
          createDistributorManagementEntity('PRODUCT-AAA'),
          createDistributorManagementEntity('PRODUCT-BBB'),
          createDistributorManagementEntity('PRODUCT-CCC'),
        ],
        {
          ...initialState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('DistributorManagement Selectors', () => {
    it('getAllDistributorManagement() should return the list of DistributorManagement', () => {
      const results = DistributorManagementSelectors.getAllDistributorManagement(state);
      const selId = getDistributorManagementId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelected() should return the selected Entity', () => {
      const result = DistributorManagementSelectors.getSelected(state);
      const selId = getDistributorManagementId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getDistributorManagementLoaded() should return the current 'loaded' status", () => {
      const result = DistributorManagementSelectors.getDistributorManagementLoaded(state);

      expect(result).toBe(true);
    });

    it("getDistributorManagementError() should return the current 'error' state", () => {
      const result = DistributorManagementSelectors.getDistributorManagementError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
