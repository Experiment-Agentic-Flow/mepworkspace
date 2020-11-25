import { EstimateTakeoffState, initialState, estimatesTakeoffReducer } from './estimate-takeoff.reducer';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';

describe('EstimateTakeoff Reducer', () => {
  beforeEach(() => {});
  describe('valid EstimateTakeoff actions ', () => {
    it('should set activated on true in state if setActivateTakeoff action is executed with activated = true', () => {
      const action = EstimateTakeoffActions.setActivateTakeoff({ activated: true });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.activated).toBe(true);
    });

    it('should set activated on true in state if setActivateTakeoff action is executed with activated = true and no previous state is defined', () => {
      const action = EstimateTakeoffActions.setActivateTakeoff({ activated: true });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);
      expect(result).toBeDefined();
      expect(result.activated).toBe(true);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = estimatesTakeoffReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
