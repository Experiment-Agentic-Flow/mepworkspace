import { myDistributorsQuery } from './distributor-management.selectors';
import { DistributorStatus, MyDistributor, Paginated } from '@hcworkspace/shared/content/distributor/management/model';

describe('DistributorManagement Selectors', () => {
  let storeState: any = null;

  const mockDistributors = {
    items: [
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
    ],
    pageNumber: 1,
    pageSize: 1,
    itemCount: 3,
    totalPages: 1,
    totalItems: 3
  } as Paginated<MyDistributor>;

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

  it('getMyDistributors() should return the distributors', () => {
    const result = myDistributorsQuery.getMyDistributors({
      ...storeState,
      distributorManagement: {
        ...storeState.distributorManagement,
        myDistributors: mockDistributors,
      },
    });

    expect(result).toEqual(mockDistributors);
  })

  it('getApprovedDistributors() should return the approved distributors', () => {
    const result = myDistributorsQuery.getApprovedDistributors({
      ...storeState,
      distributorManagement: {
        ...storeState.distributorManagement,
        myDistributors: mockDistributors,
      },
    });

    expect(result).toEqual([mockDistributors.items[2]]);
  });
});
