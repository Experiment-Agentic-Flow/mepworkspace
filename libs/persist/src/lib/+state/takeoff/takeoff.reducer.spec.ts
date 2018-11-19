import { TakeoffLoaded } from './takeoff.actions';
import {
  TakeoffState,
  initialTakeoffState,
  takeoffReducer
} from './takeoff.reducer';

describe('Takeoff Reducer', () => {
  const getTakeoffId = it => it['id'];
  let createTakeoff;

  beforeEach(() => {
    createTakeoff = (id: string, name = ''): TakeoffState => ({
      list: null,
      loaded: false
    });
  });

  describe('valid Takeoff actions ', () => {
    it('should return set the list of known Takeoff', () => {
      const takeoffs = [
        createTakeoff('PRODUCT-AAA'),
        createTakeoff('PRODUCT-zzz')
      ];
      const action = new TakeoffLoaded(takeoffs);
      const result: TakeoffState = takeoffReducer(initialTakeoffState, action);
      const selId: string = getTakeoffId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      //devnote: invalid as selected Id doesn't currently apply and takeoffstate not defined
      // expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = takeoffReducer(initialTakeoffState, action);

      expect(result).toBe(initialTakeoffState);
    });
  });
});
