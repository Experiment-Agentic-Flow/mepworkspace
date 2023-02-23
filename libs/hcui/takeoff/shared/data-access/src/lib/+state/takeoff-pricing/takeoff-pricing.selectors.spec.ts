import { initialState, SharedTakeoffPartialState, SHARED_TAKEOFF_FEATURE_KEY } from '../shared-takeoff.reducer';
import { getTakeoffPricing } from './takeoff-pricing.selectors';

describe('Takeoff Pricing Selectors', () => {
  let state: SharedTakeoffPartialState;

  beforeEach(() => {
    state = {
      sharedTakeoff: { ...initialState },
    };
  });

  describe('getTakeoffPricing', () => {
    it('should return the activeTakeoffs pricing', () => {
      const activeTakeoff = <any>{ 
        count: 123,  
        pricing: {
          price: 24.77,
          priceQuantity: 1,
          priceTotal: 247.7,
        }
      };
      state[SHARED_TAKEOFF_FEATURE_KEY].activeTakeoff = activeTakeoff;

      const result = getTakeoffPricing(state);

      expect(result).toEqual({
        price: 24.77,
        priceQuantity: 1,
        priceTotal: 247.7,
      });
    });
  });

 
});
