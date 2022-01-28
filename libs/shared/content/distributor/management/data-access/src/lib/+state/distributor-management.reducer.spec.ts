import { MyDistributorsState, distributorManagementReducer } from './distributor-management.reducer';
import * as DistributorManagementActions from './distributor-management.actions';
import { Distributor, DistributorStatus, MyDistributor, SearchedDistributor } from '@hcworkspace/shared/content/distributor/management/model';

describe('DistributorManagement Reducer', () => {
  let initialState: MyDistributorsState;

  beforeEach(() => {
    initialState = {
      myDistributors: [],
      searchedDistributors: undefined,
      isDeleteDistributorFailed: false,
      isDeleteDistributorSuccess: false,
    };
  });

  describe('loadMyDistributors', () => {
    it('should reset to initial state when starting to load my distributors', () => {
      const newState = distributorManagementReducer(
        {
          ...initialState,
          myDistributors: <MyDistributor[]>[{ distributorId: '1' }],
          isDeleteDistributorSuccess: true,
          isDeleteDistributorFailed: true,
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

  describe('deleteDistributor', () => {
    it('should change delete distributor success status to false when starting to delete distributor', () => {
      const newState = distributorManagementReducer(
        {
          ...initialState,
          isDeleteDistributorSuccess: true,
        },
        DistributorManagementActions.deleteDistributor({ payload: '1' })
      );

      expect(newState.isDeleteDistributorSuccess).toBeFalsy();
    });

    it('should change delete distributor failure status to false when starting to delete distributor', () => {
      const newState = distributorManagementReducer(
        {
          ...initialState,
          isDeleteDistributorFailed: true,
        },
        DistributorManagementActions.deleteDistributor({ payload: '1' })
      );

      expect(newState.isDeleteDistributorFailed).toBeFalsy();
    });
  });

  describe('deleteDistributorSuccess', () => {
    it('should remove distributor when delete distributor got success', () => {
      const distributors = <MyDistributor[]>[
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
        {
          ...initialState,
          myDistributors: distributors,
        },
        DistributorManagementActions.deleteDistributorSuccess({ payload: '1' })
      );

      expect(newState.myDistributors).toEqual(<MyDistributor[]>[
        {
          distributorId: '2',
          name: 'Distributor two',
        },
      ]);
    });

    it('should change delete distributor success status to true when distributor deleted successfully', () => {
      const distributors = <MyDistributor[]>[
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
        {
          ...initialState,
          myDistributors: distributors,
        },
        DistributorManagementActions.deleteDistributorSuccess({ payload: '1' })
      );

      expect(newState.isDeleteDistributorSuccess).toBeTruthy();
    });
  });

  describe('deleteDistributorFailure', () => {
    it('should change delete distributor failure status to true when delete distributor got failed', () => {
      const newState = distributorManagementReducer(
        {
          ...initialState,
        },
        DistributorManagementActions.deleteDistributorFailure()
      );

      expect(newState.isDeleteDistributorFailed).toBeTruthy();
    });
  });

  describe('submitConnectionRequest', () => {
    it('should not affect searched distributors when submitting a connection request', () => {
      const newState = distributorManagementReducer(
        {
          ...initialState,
          searchedDistributors: <SearchedDistributor[]>[{ distributorId: '1' }],
        },
        DistributorManagementActions.submitConnectionRequest({ payload: <any>{} })
      );

      expect(newState.searchedDistributors.length).toEqual(1);
    });
  });

  describe('submitConnectionRequestSuccess', () => {
    it('should not affect searched distributors on submit connection request', () => {
      const dummyDistributor: Distributor = <any>{
        distributorId: '1',
        name: 'Distributor one',
      };
      const payload = { distributor: dummyDistributor, accountNumber: '123', distributorMessage: 'Test' };

      const newState = distributorManagementReducer(
        {
          ...initialState,
          searchedDistributors: <SearchedDistributor[]>[{ distributorId: '1', status: DistributorStatus.Available }],
        },
        DistributorManagementActions.submitConnectionRequest({ payload: payload })
      );

      expect(newState.searchedDistributors.length).toEqual(1);
    });

    it('should not affect searched distributors on submit connection request success', () => {
      const dummyDistributor: Distributor = <any>{
        distributorId: '1',
        name: 'Distributor one',
      };
      const newState = distributorManagementReducer(
        {
          ...initialState,
          searchedDistributors: <SearchedDistributor[]>[{ distributorId: '1', status: DistributorStatus.Available }],
        },
        DistributorManagementActions.submitConnectionRequestSuccess({
          payload: { distributor: dummyDistributor, accountNumber: '123' },
        })
      );

      expect(newState.searchedDistributors.length).toEqual(1);
    });
  });

  describe('submitConnectionRequestFailure', () => {
    it('should not affect searched distributors on submit connection request failure', () => {
      const newState = distributorManagementReducer(
        {
          ...initialState,
          searchedDistributors: <SearchedDistributor[]>[{ distributorId: '1', status: DistributorStatus.Available }],
        },
        DistributorManagementActions.submitConnectionRequestFailure()
      );

      expect(newState.searchedDistributors.length).toEqual(1);
    });
  });
});
