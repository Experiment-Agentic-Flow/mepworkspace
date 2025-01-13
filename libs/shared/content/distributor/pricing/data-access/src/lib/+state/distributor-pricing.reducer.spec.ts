import { DistributorPricingState, distributorPricingReducer } from './distributor-pricing.reducer';
import * as DistributorPricingActions from './distributor-pricing.actions';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

describe('Distributor Pricing Reducer', () => {
  let initialState: DistributorPricingState;

  beforeEach(() => {
    jest.clearAllMocks();
    initialState = {
      pricingRequestId: undefined,
      selectedDistributors: [],
      isApplyingPrices: false,
      displayAlternatesItems: true,
    };
  });

  describe('publishPricingItems', () => {
    it('should clear correlation id while publishing pricing items', () => {
      const newState = distributorPricingReducer(
        { ...initialState, pricingRequestId: '1' },
        DistributorPricingActions.publishPricingItems({
          payload: { applicationId: 'hcui', aggregateId: 'aggregate-id-1', pricingItems: [] },
        })
      );

      expect(newState.pricingRequestId).toBeUndefined();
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

      expect(newState.pricingRequestId).toEqual('1');
    });
  });

  describe('publishPricingItems', () => {
    it('should clear correlation id while publishing pricing items', () => {
      const newState = distributorPricingReducer(
        { ...initialState, pricingRequestId: '1' },
        DistributorPricingActions.publishPricingItems({
          payload: { applicationId: 'hcui', aggregateId: 'aggregate-id-1', pricingItems: [] },
        })
      );

      expect(newState.pricingRequestId).toBeUndefined();
    });
  });

  describe('publishDistributors', () => {
    it('should set selected distributors while publishing distributors', () => {
      const newState = distributorPricingReducer(
        initialState,
        DistributorPricingActions.publishDistributors({
          distributors: <Distributor[]>[
            {
              distributorId: '1',
            },
          ],
          includeAlternates: false,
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
        { ...initialState, pricingRequestId: '1' },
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

  describe('displayAlternatesItems', () => {
    it('should set displayAlternatesItems', () => {
      const newState = distributorPricingReducer(
        { ...initialState, displayAlternatesItems: false },
        DistributorPricingActions.displayAlternatesItems({ displayItems: true })
      );

      expect(newState.displayAlternatesItems).toBeTruthy();
    });
  });
});
