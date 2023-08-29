import { CORE_TAKEOFF_FEATURE_KEY, CoreTakeoffPartialState, CoreTakeoffState } from '../core-takeoff.reducer';
import { TakeoffPricingState, initialPricingState } from './takeoff-pricing.reducer';
import * as TakeoffPricingQuery from './takeoff-pricing.selectors';
import cloneDeep from 'lodash/cloneDeep';

describe('Takeoff Pricing Selectors', () => {
  let storeState: CoreTakeoffPartialState;
  let pricingState: TakeoffPricingState;

  beforeEach(() => {
    pricingState = cloneDeep(initialPricingState);
    storeState = {
      [CORE_TAKEOFF_FEATURE_KEY]: { pricing: pricingState } as CoreTakeoffState,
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
