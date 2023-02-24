import { initialState, SharedTakeoffPartialState, SHARED_TAKEOFF_FEATURE_KEY } from '../shared-takeoff.reducer';
import { getTakeoffLabor } from './takeoff-labor.selectors';

describe('Takeoff Labor Selectors', () => {
  let state: SharedTakeoffPartialState;

  beforeEach(() => {
    state = {
      sharedTakeoff: { ...initialState },
    };
  });

  describe('getTakeoffLabor', () => {
    it('should return the activeTakeoffs labor', () => {
      const activeTakeoff = <any>{ 
        count: 123,  
        labor: {
          labor: 24.77,
          laborUnit: 1,
          laborTotal: 247.7,
        }
      };
      state[SHARED_TAKEOFF_FEATURE_KEY].activeTakeoff = activeTakeoff;

      const result = getTakeoffLabor(state);

      expect(result).toEqual({
        labor: 24.77,
        laborUnit: 1,
        laborTotal: 247.7,
      });
    });
  });

 
});
