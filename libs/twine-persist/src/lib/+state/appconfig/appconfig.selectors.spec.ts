import { Entity, AppconfigState } from './appconfig.reducer';
import { appconfigQuery } from './appconfig.selectors';

describe('Appconfig Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getAppconfigId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createAppconfig = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
    storeState = {
      appconfig: {
        list: [createAppconfig('PRODUCT-AAA'), createAppconfig('PRODUCT-BBB'), createAppconfig('PRODUCT-CCC')],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Appconfig Selectors', () => {
    it('getAllAppconfig() should return the list of Appconfig', () => {
      const results = appconfigQuery.getAllAppconfig(storeState);
      const selId = getAppconfigId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedAppconfig() should return the selected Entity', () => {
      const result = appconfigQuery.getSelectedAppconfig(storeState);
      const selId = getAppconfigId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = appconfigQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = appconfigQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
