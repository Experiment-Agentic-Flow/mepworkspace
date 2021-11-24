import { distributorPricingQuery } from './distributor-pricing.selectors';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

describe('Distributor Pricing Selectors', () => {
  let storeState = null;
  beforeEach(() => {
    storeState = {
      distributorPricing: {
        correlationId: undefined,
        selectedDistributors: [],
      },
    };
  });

  describe('getCorrelationId', () => {
    it('should return the correlationId', () => {
      const result = distributorPricingQuery.getCorrelationId({
        ...storeState,
        distributorPricing: {
          ...storeState.distributorPricing,
          correlationId: '1',
        },
      });

      expect(result).toEqual('1');
    });
  });

  describe('getSelectedDistributors', () => {
    it('should return the selected distributors', () => {
      const result = distributorPricingQuery.getSelectedDistributors({
        ...storeState,
        distributorPricing: {
          ...storeState.distributorPricing,
          selectedDistributors: <Distributor[]>[
            {
              distributorId: '1',
            },
          ],
        },
      });

      expect(result).toEqual(<Distributor[]>[
        {
          distributorId: '1',
        },
      ]);
    });
  });
});
