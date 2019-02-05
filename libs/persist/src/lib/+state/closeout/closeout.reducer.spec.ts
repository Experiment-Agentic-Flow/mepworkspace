import { AllLaborTotalsLoaded } from './closeout.actions';
import { CloseoutState, Entity, initialState, closeoutReducer } from './closeout.reducer';

describe('Closeout Reducer', () => {
  const getCloseoutId = it => it['id'];
  let createCloseout;

  beforeEach(() => {
    createCloseout = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('valid Closeout actions ', () => {
    it('should return set the list of known Closeout', () => {
      const closeouts = {};
      const action = new AllLaborTotalsLoaded(closeouts);
      const result: CloseoutState = closeoutReducer(initialState, action);
      const selId: string = getCloseoutId(result.list[1]);

      expect(result.laborTotalsLoaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = closeoutReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
