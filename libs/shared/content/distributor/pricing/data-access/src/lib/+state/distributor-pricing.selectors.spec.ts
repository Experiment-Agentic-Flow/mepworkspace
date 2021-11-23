import { distributorPricingQuery } from './distributor-pricing.selectors';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

describe('Distributor Pricing Selectors', () => {
  let storeState: any = null;
  beforeEach(() => {
    storeState = {
      distributorPricing: {
        selectedDistributors: [],
      },
    };
  });

  it('getSelectedDistributors() should return the picked distributors for pricing', () => {
    const distributors = <Distributor[]>[
      {
        distributorId: '1',
        name: 'Distributor one',
      },
      {
        distributorId: '2',
        distributorName: 'Distributor two',
      },
    ];

    const result = distributorPricingQuery.getSelectedDistributors({
      ...storeState,
      distributorPricing: {
        ...storeState.distributorPricing,
        selectedDistributors: [...distributors],
      },
    });

    expect(result).toEqual(distributors);
  });
});
