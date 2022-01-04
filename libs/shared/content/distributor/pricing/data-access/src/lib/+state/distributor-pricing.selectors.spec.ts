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
        correlationId: undefined,
        selectedDistributors: [],
        isApplyingPrices: false,
      },
    };
  });

  describe('getCorrelationId', () => {
    it('should return the correlationId', () => {
      storeState.distributorPricing.correlationId = '1';
      const result = distributorPricingQuery.getCorrelationId(storeState);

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
    it('should return the correlationId', () => {
      storeState.distributorPricing.isApplyingPrices = true;
      const result = distributorPricingQuery.getIsApplyingPrices(storeState);
      expect(result).toEqual(true);
    });
  });
});
