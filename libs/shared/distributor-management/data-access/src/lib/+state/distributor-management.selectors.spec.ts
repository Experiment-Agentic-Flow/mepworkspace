import { myDistributorsQuery } from './distributor-management.selectors';
import { Distributor } from '@hcworkspace/shared/distributor-management/model';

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

  it('getMyDistributors() should return the currently loaded myDistributors', () => {
    const distributors = <Distributor[]>[
      {
        distributorId: '1',
        distributorName: 'Distributor one',
      },
      {
        distributorId: '2',
        distributorName: 'Distributor two',
      },
    ];

    const result = myDistributorsQuery.getMyDistributors({
      ...storeState,
      distributorManagement: {
        ...storeState.distributorManagement,
        myDistributors: [...distributors],
      },
    });

    expect(result).toEqual(distributors);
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
