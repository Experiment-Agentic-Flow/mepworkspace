import { MyDistributorsState, distributorManagementReducer } from './distributor-management.reducer';
import * as DistributorManagementActions from './distributor-management.actions';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';

describe('DistributorManagement Reducer', () => {
  let initialState: MyDistributorsState;

  beforeEach(() => {
    initialState = {
      myDistributors: [],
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
