import { CostLibrary, CostLibrariesState } from './costlibraries.reducer';
import { costLibrariesQuery } from './costlibraries.selectors';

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
      const results = costLibrariesQuery.getAllCostlibraries(storeState);
      const selId = getCostlibrariesId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedCostlibraries() should return the selected Entity', () => {
      const result = costLibrariesQuery.getSelectedCostlibraries(storeState);
      const selId = getCostlibrariesId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = costLibrariesQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = costLibrariesQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
