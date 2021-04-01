import { DirectCostsEntity } from './direct-costs.models';
import * as DirectCostsActions from './direct-costs.actions';
import { State, initialState, reducer } from './direct-costs.reducer';

describe('DirectCosts Reducer', () => {
  const createDirectCostsEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as DirectCostsEntity);

  beforeEach(() => {});

  describe('valid DirectCosts actions', () => {
    it('loadDirectCostsSuccess should return set the list of known DirectCosts', () => {
      const directCosts = [createDirectCostsEntity('PRODUCT-AAA'), createDirectCostsEntity('PRODUCT-zzz')];
      const action = DirectCostsActions.loadDirectCostsSuccess({ directCosts });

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
