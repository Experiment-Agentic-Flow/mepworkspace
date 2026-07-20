import { distributorPricingQuery } from './distributor-pricing.selectors';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { initialState, DistributorPricingState } from './distributor-pricing.reducer';

describe('Distributor Pricing Selectors', () => {
  let storeState: {
    distributorPricing: DistributorPricingState;
  };
  beforeEach(() => {
    jest.clearAllMocks();
    storeState = {
      distributorPricing: {
        pricingRequestId: undefined,
        selectedDistributors: [],
        isApplyingPrices: false,
        displayAlternatesItems: false,
      },
    };
  });

  describe('getPricingRequestId', () => {
    it('should return the pricingRequestId', () => {
      storeState.distributorPricing.pricingRequestId = 'correlation-id';
      const result = distributorPricingQuery.getPricingRequestId(storeState);

      expect(result).toEqual('correlation-id');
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

  describe('displayAlternatesItems', () => {
    it('should return the displayAlternatesItems', () => {
      storeState.distributorPricing.displayAlternatesItems = true;
      const result = distributorPricingQuery.displayAlternatesItems(storeState);
      expect(result).toEqual(true);
    });
  });
});
