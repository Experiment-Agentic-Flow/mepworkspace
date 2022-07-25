import { distributorPricingQuery } from './distributor-pricing.selectors';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { initialState, DistributorPricingState } from './distributor-pricing.reducer';

describe('Distributor Pricing Selectors', () => {
  let storeState: {
    distributorPricing: DistributorPricingState;
  };
  beforeEach(() => {
    storeState = {
      distributorPricing: {
        pricingRequestId: undefined,
        selectedDistributors: [],
        isApplyingPrices: false,
      },
    };
  });

  describe('getPricingRequestId', () => {
    xit('should return the pricingRequestId', () => {
      storeState.distributorPricing.pricingRequestId = '1';
      const result = distributorPricingQuery.getPricingRequestId(storeState);

      expect(result).toEqual('1');
    });
  });

  describe('getSelectedDistributors', () => {
    it('should return the selected distributors', () => {
      storeState.distributorPricing.selectedDistributors = <any>[
        {
          distributorId: '1',
        },
      ];
      const result = distributorPricingQuery.getSelectedDistributors(storeState);

      expect(result).toEqual(<Distributor[]>[
        {
          distributorId: '1',
        },
      ]);
    });
  });

  describe('getIsApplyingSelections', () => {
    it('should return the pricingRequestId', () => {
      storeState.distributorPricing.isApplyingPrices = true;
      const result = distributorPricingQuery.getIsApplyingPrices(storeState);
      expect(result).toEqual(true);
    });
  });
});
