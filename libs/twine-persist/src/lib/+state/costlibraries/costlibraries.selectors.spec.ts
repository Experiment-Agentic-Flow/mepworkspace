import { CostLibrary, CostlibrariesState } from './costlibraries.reducer';
import { costlibrariesQuery } from './costlibraries.selectors';

describe('Costlibraries Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getCostlibrariesId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createCostlibraries = (id: string, name = ''): CostLibrary => ({
      id,
      name: name || `name-${id}`
    });
    storeState = {
      costlibraries: {
        list: [
          createCostlibraries('PRODUCT-AAA'),
          createCostlibraries('PRODUCT-BBB'),
          createCostlibraries('PRODUCT-CCC')
        ],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  //TODO: Implementation in progress - Remove skip (x)describe when it has ready
  xdescribe('Costlibraries Selectors', () => {
    it('getAllCostlibraries() should return the list of Costlibraries', () => {
      const results = costlibrariesQuery.getAllCostlibraries(storeState);
      const selId = getCostlibrariesId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedCostlibraries() should return the selected Entity', () => {
      const result = costlibrariesQuery.getSelectedCostlibraries(storeState);
      const selId = getCostlibrariesId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = costlibrariesQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = costlibrariesQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
