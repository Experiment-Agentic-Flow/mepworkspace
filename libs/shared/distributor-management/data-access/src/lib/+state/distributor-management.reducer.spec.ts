import { DistributorManagementEntity } from './distributor-management.models';
import * as DistributorManagementActions from './distributor-management.actions';
import { State, initialState, reducer } from './distributor-management.reducer';

describe('DistributorManagement Reducer', () => {
  const createDistributorManagementEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as DistributorManagementEntity);

  beforeEach(() => {});

  describe('valid DistributorManagement actions', () => {
    it('loadDistributorManagementSuccess should return set the list of known DistributorManagement', () => {
      const distributorManagement = [
        createDistributorManagementEntity('PRODUCT-AAA'),
        createDistributorManagementEntity('PRODUCT-zzz'),
      ];
      const action = DistributorManagementActions.loadDistributorManagementSuccess({ distributorManagement });

      const result: State = reducer(initialState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = reducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
