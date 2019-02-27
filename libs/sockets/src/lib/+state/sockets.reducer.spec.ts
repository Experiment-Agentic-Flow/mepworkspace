import { SocketsLoaded } from './sockets.actions';
import { SocketsState, Entity, initialState, socketsReducer } from './sockets.reducer';

describe('Sockets Reducer', () => {
  const getSocketsId = it => it['id'];
  let createSockets;

  beforeEach(() => {
    createSockets = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('valid Sockets actions ', () => {
    it('should return set the list of known Sockets', () => {
      const socketss = [createSockets('PRODUCT-AAA'), createSockets('PRODUCT-zzz')];
      const action = new SocketsLoaded(socketss);
      const result: SocketsState = socketsReducer(initialState, action);
      const selId: string = getSocketsId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = socketsReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
