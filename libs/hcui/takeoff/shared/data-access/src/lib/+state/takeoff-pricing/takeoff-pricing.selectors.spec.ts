import { SHARED_TAKEOFF_FEATURE_KEY, SharedTakeoffPartialState, SharedTakeoffState } from '../shared-takeoff.reducer';
import { TakeoffPricingState, initialPricingState } from './takeoff-pricing.reducer';
import * as TakeoffPricingQuery from './takeoff-pricing.selectors';
import cloneDeep from 'lodash/cloneDeep';

describe('Takeoff Pricing Selectors', () => {
  let storeState: SharedTakeoffPartialState;
  let pricingState: TakeoffPricingState;

  beforeEach(() => {
    pricingState = cloneDeep(initialPricingState);
    storeState = {
      [SHARED_TAKEOFF_FEATURE_KEY]: { pricing: pricingState } as SharedTakeoffState,
    };
  });

  describe('getTakeoffPricing', () => {
    it('should return the takeoff pricing state', () => {
      pricingState.price = 24.77;
      pricingState.priceQuantity = 1;
      pricingState.priceTotal = 247.7;

      const result = TakeoffPricingQuery.getTakeoffPricing(storeState);

      expect(result).toEqual(pricingState);
    });
  });
});
