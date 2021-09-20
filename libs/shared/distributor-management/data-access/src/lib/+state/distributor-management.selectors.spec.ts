import { Distributor } from '../models/distributor';
import { myDistributorsQuery } from './distributor-management.selectors';

describe('DistributorManagement Selectors', () => {
  let storeState: any = null;
  beforeEach(() => {
    storeState = {
      distributorManagement: {
        loaded: false,
        myDistributors: [],
      },
    };
  });

  it('getMyDistributors() should return the currently loaded myDistributors', () => {
    const dummyDistributors: Distributor[] = <any>[
      {
        distributorId: '1',
        distributorName: 'Distributor one',
      },
      {
        distributorId: '2',
        distributorName: 'Distributor two',
      },
    ];
    storeState.distributorManagement.myDistributors = dummyDistributors;
    const result = myDistributorsQuery.getMyDistributors(storeState);
    expect(result).toEqual(dummyDistributors);
  });
});
