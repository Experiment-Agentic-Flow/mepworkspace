import { Entity, UnitsystemsState } from './unitsystems.reducer';
import { unitsystemsQuery } from './unitsystems.selectors';

describe('Unitsystems Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getUnitsystemsId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createUnitsystems = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
    storeState = {
      unitsystems: {
        list: [createUnitsystems('PRODUCT-AAA'), createUnitsystems('PRODUCT-BBB'), createUnitsystems('PRODUCT-CCC')],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Unitsystems Selectors', () => {
    it('getAllUnitsystems() should return the list of Unitsystems', () => {
      const results = unitsystemsQuery.getAllUnitsystems(storeState);
      const selId = getUnitsystemsId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedUnitsystems() should return the selected Entity', () => {
      const result = unitsystemsQuery.getSelectedUnitsystems(storeState);
      const selId = getUnitsystemsId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = unitsystemsQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = unitsystemsQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
