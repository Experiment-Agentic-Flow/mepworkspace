import { Entity, SystemwbsesState } from './systemwbses.reducer';
import { systemwbsesQuery } from './systemwbses.selectors';

describe('Systemwbses Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getSystemwbsesId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createSystemwbses = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
    storeState = {
      systemwbses: {
        list: [createSystemwbses('PRODUCT-AAA'), createSystemwbses('PRODUCT-BBB'), createSystemwbses('PRODUCT-CCC')],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Systemwbses Selectors', () => {
    it('getAllSystemwbses() should return the list of Systemwbses', () => {
      const results = systemwbsesQuery.getAllSystemwbses(storeState);
      const selId = getSystemwbsesId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedSystemwbses() should return the selected Entity', () => {
      const result = systemwbsesQuery.getSelectedSystemwbses(storeState);
      const selId = getSystemwbsesId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = systemwbsesQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = systemwbsesQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
