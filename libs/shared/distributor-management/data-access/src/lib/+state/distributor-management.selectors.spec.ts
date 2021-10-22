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

  it('getSearchedDistributors() should return the searched for distributors', () => {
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

  describe('getIsSubmitConnectionRequestSuccess', () => {
    it('should return status of submit connection request success', () => {
      const result = myDistributorsQuery.getIsSubmitConnectionRequestSuccess({
        ...storeState,
        distributorManagement: {
          ...storeState.distributorManagement,
          isSubmitConnectionRequestSuccess: true,
        },
      });

      expect(result).toBeTruthy();
    });
  });

  describe('getIsSubmitConnectionRequestFailed', () => {
    it('should return status of submit connection request failure', () => {
      const result = myDistributorsQuery.getIsSubmitConnectionRequestFailed({
        ...storeState,
        distributorManagement: {
          ...storeState.distributorManagement,
          isSubmitConnectionRequestFailed: true,
        },
      });

      expect(result).toBeTruthy();
    });
  });
});
