import { DistributorPricingState, distributorPricingReducer } from './distributor-pricing.reducer';
import * as DistributorPricingActions from './distributor-pricing.actions';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

describe('Distributor Pricing Reducer', () => {
  let initialState: DistributorPricingState;

  beforeEach(() => {
    initialState = {
      selectedDistributors: [],
      correlationId: undefined,
    };
  });

  describe('selectDistributors', () => {
    it('should populate selected distributors in state', () => {
      const selection = <Distributor[]>[{ distributorId: '1' }];

      const newState = distributorPricingReducer(
        initialState,
        DistributorPricingActions.selectDistributors({ payload: selection })
      );

      expect(newState.selectedDistributors).toEqual(selection);
    });
  });

  describe('publishPricingItems', () => {
    it('should clear correlation id while publishing pricing items', () => {
      const newState = distributorPricingReducer(
        { ...initialState, correlationId: '1' },
        DistributorPricingActions.publishPricingItems({
          payload: { applicationId: 'hcui', aggregateId: 'aggregate-id-1', pricingItems: [] },
        })
      );

      expect(newState.correlationId).toBeUndefined();
    });
  });

  describe('publishPricingItemsSuccess', () => {
    it('should set correlation id after publishing pricing items success', () => {
      const newState = distributorPricingReducer(
        initialState,
        DistributorPricingActions.publishPricingItemsSuccess({
          payload: '1',
        })
      );

      expect(newState.correlationId).toEqual('1');
    });
  });
});
