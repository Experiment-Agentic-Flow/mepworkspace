import { LaborLoaded } from './closeout.actions';
import { CloseoutState, initialCloseoutState, closeoutReducer } from './closeout.reducer';
import { LaborPayloadModel } from './models/labor';

describe('Closeout Reducer', () => {
  const getCloseoutId = it => it['id'];
  const createCloseout: any = null;

  beforeEach(() => {
    // createCloseout = (id: string): LaborPayloadModel => ({
    //   id
    // });
  });

  describe('valid Closeout actions ', () => {
    it('should return set the list of known Closeout', () => {
      const closeouts = createCloseout('PRODUCT-zzz');
      const action = new LaborLoaded(closeouts);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(result.laborLoaded).toBe(true);
      expect(result.labor).toBeTruthy();
      expect(result.labor.id).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = closeoutReducer(initialCloseoutState, action);

      expect(result).toBe(initialCloseoutState);
    });
  });
});
