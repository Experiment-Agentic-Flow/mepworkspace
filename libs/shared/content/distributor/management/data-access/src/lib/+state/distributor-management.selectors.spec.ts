import { myDistributorsQuery } from './distributor-management.selectors';
import { Distributor, DistributorStatus } from '@hcworkspace/shared/content/distributor/management/model';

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
        name: 'Distributor one',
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

  it('getApprovedDistributors() should return the approved distributors', () => {
    const distributors = <Distributor[]>[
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

  it('getSearchedDistributors() should return the searched for distributors', () => {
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

    const result = myDistributorsQuery.getSearchedDistributors({
      ...storeState,
      distributorManagement: {
        ...storeState.distributorManagement,
        searchedDistributors: [...distributors],
      },
    });

    expect(result).toEqual(distributors);
  });

  describe('getIsSearchDistributorSuccess', () => {
    it('should return status of search distributor success', () => {
      const result = myDistributorsQuery.getIsSearchDistributorSuccess({
        ...storeState,
        distributorManagement: {
          ...storeState.distributorManagement,
          isSearchDistributorsSuccess: true,
        },
      });

      expect(result).toBeTruthy();
    });
  });

  describe('getIsSearchDistributorFailed', () => {
    it('should return status of search distributor failure', () => {
      const result = myDistributorsQuery.getIsSearchDistributorFailed({
        ...storeState,
        distributorManagement: {
          ...storeState.distributorManagement,
          isSearchDistributorsFailed: true,
        },
      });

      expect(result).toBeTruthy();
    });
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
