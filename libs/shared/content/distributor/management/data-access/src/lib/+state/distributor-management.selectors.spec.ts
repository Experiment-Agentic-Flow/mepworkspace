import { myDistributorsQuery } from './distributor-management.selectors';
import { Distributor, DistributorStatus, MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';

describe('DistributorManagement Selectors', () => {
  let storeState: any = null;
  beforeEach(() => {
    storeState = {
      distributorManagement: {
        myDistributors: [],
        isDeleteDistributorSuccess: false,
        isDeleteDistributorFailed: false,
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

    const result = myDistributorsQuery.getApprovedDistributors({
      ...storeState,
      distributorManagement: {
        ...storeState.distributorManagement,
        myDistributors: [...distributors],
      },
    });

    expect(result).toEqual([distributors[2]]);
  });

  describe('getIsDeleteDistributorSuccess', () => {
    it('should return status of delete distributor success', () => {
      const result = myDistributorsQuery.getIsDeleteDistributorSuccess({
        ...storeState,
        distributorManagement: {
          ...storeState.distributorManagement,
          isDeleteDistributorSuccess: true,
        },
      });

      expect(result).toBeTruthy();
    });
  });

  describe('getIsDeleteDistributorFailed', () => {
    it('should return status of delete distributor failure', () => {
      const result = myDistributorsQuery.getIsDeleteDistributorFailed({
        ...storeState,
        distributorManagement: {
          ...storeState.distributorManagement,
          isDeleteDistributorFailed: true,
        },
      });

      expect(result).toBeTruthy();
    });
  });
});
