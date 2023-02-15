import { MyDistributorsState, distributorManagementReducer } from './distributor-management.reducer';
import * as DistributorManagementActions from './distributor-management.actions';
import { MyDistributor, Paginated } from '@hcworkspace/shared/content/distributor/management/model';

describe('DistributorManagement Reducer', () => {
  let initialState: MyDistributorsState;

  beforeEach(() => {
    initialState = {
      myDistributors: [],
      distributors: undefined
    };
  });

  describe('loadMyDistributors', () => {
    it('should reset to initial state when starting to load my distributors', () => {
      const newState = distributorManagementReducer(
        {
          ...initialState,
          myDistributors: <MyDistributor[]>[{ distributorId: '1' }],
        },
        DistributorManagementActions.loadMyDistributors()
      );

      expect(newState).toEqual(initialState);
    });
  });

  describe('loadMyDistributorsSuccess', () => {
    it('should load MyDistributors successfully', () => {
      const dummyDistributors: MyDistributor[] = <any>[
        {
          distributorId: '1',
          name: 'Distributor one',
        },
        {
          distributorId: '2',
          name: 'Distributor two',
        },
      ];

      const newState = distributorManagementReducer(
        initialState,
        DistributorManagementActions.loadMyDistributorsSuccess({ payload: dummyDistributors })
      );

      expect(newState.myDistributors).toEqual(dummyDistributors);
    });
  });

  describe('loadDistributor', () => {
    it('should reset to initial state when starting to load distributors', () => {
      const distributors: Paginated<MyDistributor> = <any>{
        items: [
          { distributorId: '1' }
        ],

      }
      const newState = distributorManagementReducer(
        {
          ...initialState,
          distributors: distributors
        },
        DistributorManagementActions.loadDistributors({pageNumber: 1, pageSize: 1})
      );

      expect(newState).toEqual(initialState);
    });
  });


  describe('loadDistributorsSuccess', () => {
    it('should load Distributors successfully', () => {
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
        DistributorManagementActions.loadDistributorsSuccess({ payload: dummyDistributors })
      );

      expect(newState.distributors).toEqual(dummyDistributors);
    });
  });

  describe('distributorDeleted', () => {
    it('should remove distributor', () => {
      const distributors = <MyDistributor[]>[
        {
          relationshipId: '1',
          name: 'Distributor one',
        },
        {
          relationshipId: '2',
          name: 'Distributor two',
        },
      ];

      const newState = distributorManagementReducer(
        {
          ...initialState,
          myDistributors: distributors,
        },
        DistributorManagementActions.distributorDeleted({ relationshipId: '1' })
      );

      expect(newState.myDistributors).toEqual(<MyDistributor[]>[
        {
          relationshipId: '2',
          name: 'Distributor two',
        },
      ]);
    });
  });
});
