import { DistributorPricingState, distributorPricingReducer } from './distributor-pricing.reducer';
import * as DistributorPricingActions from './distributor-pricing.actions';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

describe('Distributor Pricing Reducer', () => {
  let initialState: DistributorPricingState;

  beforeEach(() => {
    initialState = {
      selectedDistributors: []
    };
  });

  describe('selectDistributors', () => {
    it('should populate selected distributors in state', () => {
      const selection =  <Distributor[]>[{ distributorId: '1' }];

      const newState = distributorPricingReducer(initialState, DistributorPricingActions.selectDistributors({ payload: selection }));

      expect(newState.selectedDistributors).toEqual(selection);
    });
  });
});
