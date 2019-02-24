import { Entity, SocketsState } from './sockets.reducer';
import { socketsQuery } from './sockets.selectors';

describe('Sockets Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getSocketsId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createSockets = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
    storeState = {
      sockets: {
        list: [createSockets('PRODUCT-AAA'), createSockets('PRODUCT-BBB'), createSockets('PRODUCT-CCC')],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Sockets Selectors', () => {
    it('getAllSockets() should return the list of Sockets', () => {
      const results = socketsQuery.getAllSockets(storeState);
      const selId = getSocketsId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedSockets() should return the selected Entity', () => {
      const result = socketsQuery.getSelectedSockets(storeState);
      const selId = getSocketsId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = socketsQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = socketsQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
