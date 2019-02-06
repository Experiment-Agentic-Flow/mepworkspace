import { AllLaborTotalsLoaded } from './closeout.actions';
import { CloseoutState, initialCloseoutState, closeoutReducer } from './closeout.reducer';
import { LaborTotals } from './models/laborTotals';

describe('Closeout Reducer', () => {
  const getCloseoutId = it => it['id'];
  let createCloseout;

  beforeEach(() => {
    createCloseout = (id: string): LaborTotals => ({
      id
    });
  });

  describe('valid Closeout actions ', () => {
    it('should return set the list of known Closeout', () => {
      const closeouts = createCloseout('PRODUCT-zzz');
      const action = new AllLaborTotalsLoaded(closeouts);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(result.laborTotalsLoaded).toBe(true);
      expect(result.laborTotals).toBeTruthy();
      expect(result.laborTotals.id).toBe('PRODUCT-zzz');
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
