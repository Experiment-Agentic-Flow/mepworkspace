import { DirectCostsEntity } from './direct-costs.models';
import { State, directCostsAdapter, initialState } from './direct-costs.reducer';
import * as DirectCostsSelectors from './direct-costs.selectors';

describe('DirectCosts Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getDirectCostsId = (it) => it['id'];
  const createDirectCostsEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as DirectCostsEntity);

  let state;

  beforeEach(() => {
    state = {
      directCosts: directCostsAdapter.setAll(
        [
          createDirectCostsEntity('PRODUCT-AAA'),
          createDirectCostsEntity('PRODUCT-BBB'),
          createDirectCostsEntity('PRODUCT-CCC'),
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

  describe('DirectCosts Selectors', () => {
    it('getAllDirectCosts() should return the list of DirectCosts', () => {
      const results = DirectCostsSelectors.getAllDirectCosts(state);
      const selId = getDirectCostsId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelected() should return the selected Entity', () => {
      const result = DirectCostsSelectors.getSelected(state);
      const selId = getDirectCostsId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getDirectCostsLoaded() should return the current 'loaded' status", () => {
      const result = DirectCostsSelectors.getDirectCostsLoaded(state);

      expect(result).toBe(true);
    });

    it("getDirectCostsError() should return the current 'error' state", () => {
      const result = DirectCostsSelectors.getDirectCostsError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
