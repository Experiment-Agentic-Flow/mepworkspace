import { CostType, CosttypesState } from './costtypes.reducer';
import { costtypesQuery } from './costtypes.selectors';


//TODO: Implementation in progress - Remove skip (x)describe when it has ready
xdescribe('Costtypes Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getCosttypesId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createCosttypes = (id: string, name = ''): CostType => ({
      id,
      name: name || `name-${id}`
    });
    storeState = {
      costtypes: {
        list: [createCosttypes('PRODUCT-AAA'), createCosttypes('PRODUCT-BBB'), createCosttypes('PRODUCT-CCC')],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  xdescribe('Costtypes Selectors', () => {
    it('getAllCosttypes() should return the list of Costtypes', () => {
      const results = costtypesQuery.getAllCosttypes(storeState);
      const selId = getCosttypesId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedCosttypes() should return the selected Entity', () => {
      const result = costtypesQuery.getSelectedCosttypes(storeState);
      const selId = getCosttypesId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = costtypesQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = costtypesQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
