import { distributorPricingQuery } from './distributor-pricing.selectors';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

describe('Distributor Pricing Selectors', () => {
  let storeState: any = null;
  beforeEach(() => {
    storeState = {
      distributorPricing: {
        correlationId: undefined,
      },
    };
  });

  it('getCorrelationId() should return the correlationId', () => {
    const correlationId = '1';

    const result = distributorPricingQuery.getCorrelationId({
      correlationId,
    });

    expect(result).toEqual(correlationId);
  });
});
