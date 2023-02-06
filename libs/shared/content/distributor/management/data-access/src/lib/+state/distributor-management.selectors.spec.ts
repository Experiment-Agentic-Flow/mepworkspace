import { myDistributorsQuery } from './distributor-management.selectors';
import { DistributorStatus, MyDistributor, Paginated } from '@hcworkspace/shared/content/distributor/management/model';

describe('DistributorManagement Selectors', () => {
  let storeState: any = null;
  beforeEach(() => {
    storeState = {
      distributorManagement: {
        myDistributors: [],
        distributors: <any>{},
        isDeleteDistributorSuccess: false,
        isDeleteDistributorFailed: false,
      },
    };
  });

  it('getDistributors() should return the distributors', () => {
    const distributors : Paginated<MyDistributor> = <any>{
      items: [
        {
          distributorId: '1',
          name: 'Distributor one',
        },
        {
          distributorId: '2',
          name: 'Distributor two',
        },
      ],
      pageNumber: 1,
      pageSize: 1,
      itemCount: 3,
      totalPages: 1,
      totalItems: 3
    }

    const result = myDistributorsQuery.getDistributors({
      ...storeState,
      distributorManagement: {
        ...storeState.distributorManagement,
        distributors: distributors,
      },
    });

    expect(result).toEqual(distributors);
  })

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

    const result = myDistributorsQuery.getApprovedDistributors({
      ...storeState,
      distributorManagement: {
        ...storeState.distributorManagement,
        myDistributors: [...distributors],
      },
    });

    expect(result).toEqual([distributors[2]]);
  });
});
