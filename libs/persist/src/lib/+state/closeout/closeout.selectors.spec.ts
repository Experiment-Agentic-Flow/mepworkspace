import { Entity, CloseoutState } from './closeout.reducer';
import { closeoutQuery } from './closeout.selectors';

describe('Closeout Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getCloseoutId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createCloseout = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
    storeState = {
      closeout: {
        list: [createCloseout('PRODUCT-AAA'), createCloseout('PRODUCT-BBB'), createCloseout('PRODUCT-CCC')],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Closeout Selectors', () => {
    it('getAllCloseout() should return the list of Closeout', () => {
      const results = closeoutQuery.getAllCloseout(storeState);
      const selId = getCloseoutId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedCloseout() should return the selected Entity', () => {
      const result = closeoutQuery.getSelectedCloseout(storeState);
      const selId = getCloseoutId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = closeoutQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = closeoutQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
