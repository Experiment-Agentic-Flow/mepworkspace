import { DistributorStatus, MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { myProjectsQuery } from './projects.selectors';

describe('DistributorManagement Selectors', () => {
  let storeState: any = null;
  beforeEach(() => {
    storeState = {
      projects: {
        myDistributors: [],
      },
    };
  });

  it('getApprovedDistributors() should return the approved distributors', () => {
    const distributors = <MyDistributor[]>[
      {
        distributorId: '1',
        name: 'Distributor one',
        status: DistributorStatus.Available,
      },
      {
        distributorId: '2',
        distributorName: 'Distributor two',
        status: DistributorStatus.Rejected,
      },
      {
        distributorId: '3',
        distributorName: 'Distributor three',
        status: DistributorStatus.Approved,
      },
    ];

    const result = myProjectsQuery.getApprovedDistributors({
      ...storeState,
      projects: {
        ...storeState.projects,
        myDistributors: [...distributors],
      },
    });

    expect(result).toEqual([distributors[2]]);
  });
});
