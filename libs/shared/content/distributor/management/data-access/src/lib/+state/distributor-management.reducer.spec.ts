import { MyDistributorsState, distributorManagementReducer } from './distributor-management.reducer';
import * as DistributorManagementActions from './distributor-management.actions';
import { MyDistributor, Paginated } from '@hcworkspace/shared/content/distributor/management/model';

describe('DistributorManagement Reducer', () => {
  let initialState: MyDistributorsState;

  beforeEach(() => {
    initialState = {
      distributors: [],
      myDistributors: undefined
    };
  });

  describe('loadMyDistributor', () => {
    it('should reset to initial state when starting to load my distributors', () => {
      const myDistributors: Paginated<MyDistributor> = <any>{
        items: [
          { distributorId: '1' }
        ],
      }
      const newState = distributorManagementReducer(
        {
          ...initialState,
          myDistributors: myDistributors
        },
        DistributorManagementActions.loadMyDistributors({pageNumber: 1, pageSize: 1})
      );

      expect(newState).toEqual(initialState);
    });
  });

  describe('loadMyDistributorsSuccess', () => {
    it('should load MyDistributors successfully', () => {
      const dummyDistributors: Paginated<MyDistributor> = <any>{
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
      };

      const newState = distributorManagementReducer(
        initialState,
        DistributorManagementActions.loadMyDistributorsSuccess({ payload: dummyDistributors })
      );

      expect(newState.myDistributors).toEqual(dummyDistributors);
    });
  });

  describe('distributorDeleted', () => {
    it('should remove distributor', () => {
      const myDistributors: Paginated<MyDistributor> = <any>{
        items: [
          {
            relationshipId: '1',
            name: 'Distributor one',
          },
          {
            relationshipId: '2',
            name: 'Distributor two',
          },
        ],
      }

      const newState = distributorManagementReducer(
        {
          ...initialState,
          myDistributors: myDistributors,
        },
        DistributorManagementActions.distributorDeleted({ relationshipId: '1' })
      );

      expect(newState.distributors).toEqual(<MyDistributor[]>[
        {
          relationshipId: '2',
          name: 'Distributor two',
        },
      ]);
    });
  });
});
