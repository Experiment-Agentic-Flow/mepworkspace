import { DistributorPricingState, distributorPricingReducer } from './distributor-pricing.reducer';
import * as DistributorPricingActions from './distributor-pricing.actions';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

describe('Distributor Pricing Reducer', () => {
  let initialState: DistributorPricingState;

  beforeEach(() => {
    initialState = {
      correlationId: undefined,
      selectedDistributors: [],
      isApplyingPrices: false,
    };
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

  describe('publishDistributors', () => {
    it('should set selected distributors while publishing distributors', () => {
      const newState = distributorPricingReducer(
        initialState,
        DistributorPricingActions.publishDistributors({
          payload: <Distributor[]>[
            {
              distributorId: '1',
            },
          ],
        })
      );

      expect(newState.selectedDistributors).toEqual(<Distributor[]>[
        {
          distributorId: '1',
        },
      ]);
    });
  });

  describe('pricingRequestCompleted', () => {
    it('should reset the feature state', () => {
      const newState = distributorPricingReducer(
        { ...initialState, correlationId: '1' },
        DistributorPricingActions.pricingRequestCompleted()
      );

      expect(newState).toEqual(initialState);
    });
  });

  describe('pricingRequestCancelled', () => {
    it('should reset the feature state', () => {
      const newState = distributorPricingReducer(
        { ...initialState, isApplyingPrices: true },
        DistributorPricingActions.pricingRequestCompleted()
      );

      expect(newState).toEqual(initialState);
    });
  });

  describe('applyPricingSelections', () => {
    it('should update the flag in state to indicate prices are being applied', () => {
      const newState = distributorPricingReducer(
        { ...initialState, isApplyingPrices: false },
        DistributorPricingActions.applyPricingSelections()
      );

      expect(newState.isApplyingPrices).toBeTruthy();
    });
  });

  describe('applyPricingSelectionsSuccess', () => {
    it('should update the flag in state to indicate prices are no longer being applied', () => {
      const newState = distributorPricingReducer(
        { ...initialState, isApplyingPrices: true },
        DistributorPricingActions.applyPricingSelectionsSuccess()
      );

      expect(newState.isApplyingPrices).toBeFalsy();
    });
  });
});
