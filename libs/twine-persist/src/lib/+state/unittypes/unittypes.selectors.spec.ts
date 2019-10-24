import { Entity, UnittypesState } from './unittypes.reducer';
import { unittypesQuery } from './unittypes.selectors';

describe('Unittypes Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getUnittypesId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createUnittypes = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
    storeState = {
      unittypes: {
        list: [createUnittypes('PRODUCT-AAA'), createUnittypes('PRODUCT-BBB'), createUnittypes('PRODUCT-CCC')],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Unittypes Selectors', () => {
    it('getAllUnittypes() should return the list of Unittypes', () => {
      const results = unittypesQuery.getAllUnittypes(storeState);
      const selId = getUnittypesId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedUnittypes() should return the selected Entity', () => {
      const result = unittypesQuery.getSelectedUnittypes(storeState);
      const selId = getUnittypesId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = unittypesQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = unittypesQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
