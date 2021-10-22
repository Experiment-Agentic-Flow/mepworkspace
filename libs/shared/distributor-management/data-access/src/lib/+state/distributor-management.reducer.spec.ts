import { MyDistributorsState, distributorManagementReducer } from './distributor-management.reducer';
import * as DistributorManagementActions from './distributor-management.actions';
import { Distributor, DistributorStatus } from '@hcworkspace/shared/distributor-management/model';

describe('DistributorManagement Reducer', () => {
  let initialState: MyDistributorsState;

  beforeEach(() => {
    initialState = {
      myDistributors: [],
      searchedDistributors: undefined,
      isDeleteDistributorFailed: false,
      isDeleteDistributorSuccess: false,
      isLoadMyDistributorsSuccess: false,
      isLoadMyDistributorsFailed: false,
      isSearchDistributorsSuccess: false,
      isSearchDistributorsFailed: false,
      isSubmitConnectionRequestSuccess: false,
      isSubmitConnectionRequestFailed: false,
    };
  });

  describe('loadMyDistributors', () => {
    it('should reset to initial state when starting to load my distributors', () => {
      const newState = distributorManagementReducer(
        {
          ...initialState,
          myDistributors: <Distributor[]>[{ distributorId: '1' }],
          isDeleteDistributorSuccess: true,
          isDeleteDistributorFailed: true,
          isLoadMyDistributorsFailed: true,
          isLoadMyDistributorsSuccess: true,
          isSearchDistributorsSuccess: true,
          isSearchDistributorsFailed: true,
          isSubmitConnectionRequestSuccess: false,
          isSubmitConnectionRequestFailed: false,
        },
        DistributorManagementActions.loadMyDistributors()
      );

      expect(newState).toEqual(initialState);
    });
  });

  describe('loadMyDistributorsSuccess', () => {
    it('should load MyDistributors successfully', () => {
      const dummyDistributors: Distributor[] = <any>[
        {
          distributorId: '1',
          distributorName: 'Distributor one',
        },
        {
          distributorId: '2',
          distributorName: 'Distributor two',
        },
      ];

      const newState = distributorManagementReducer(
        initialState,
        DistributorManagementActions.loadMyDistributorsSuccess({ payload: dummyDistributors })
      );

      expect(newState.myDistributors).toEqual(dummyDistributors);
    });

    it('should change load success status to true when my distributors successfully loaded', () => {
      const dummyDistributors: Distributor[] = <any>[
        {
          distributorId: '1',
          distributorName: 'Distributor one',
        },
        {
          distributorId: '2',
          distributorName: 'Distributor two',
        },
      ];

      const newState = distributorManagementReducer(
        initialState,
        DistributorManagementActions.loadMyDistributorsSuccess({ payload: dummyDistributors })
      );

      expect(newState.isLoadMyDistributorsSuccess).toBeTruthy();
    });
  });

  describe('loadMyDistributorsFailure', () => {
    it('should change load failure status to true when load my distributors got failed', () => {
      const newState = distributorManagementReducer(
        initialState,
        DistributorManagementActions.loadMyDistributorsFailure()
      );

      expect(newState.isLoadMyDistributorsFailed).toBeTruthy();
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

      const newState = distributorManagementReducer(
        {
          ...initialState,
          myDistributors: distributors,
        },
        DistributorManagementActions.deleteDistributorSuccess({ payload: '1' })
      );

      expect(newState.myDistributors).toEqual(<Distributor[]>[
        {
          distributorId: '2',
          distributorName: 'Distributor two',
        },
      ]);
    });

    it('should change delete distributor success status to true when distributor deleted successfully', () => {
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

  describe('searchDistributors', () => {
    it('should reset search success & failure states when starting distributors search', () => {
      const payload = { zipCode: '12345', distance: '5', industry: 'Electrical' };
      const newState = distributorManagementReducer(
        {
          ...initialState,
          searchedDistributors: <Distributor[]>[{ distributorId: '1' }],
          isSearchDistributorsSuccess: true,
          isSearchDistributorsFailed: true,
        },
        DistributorManagementActions.searchDistributors({ payload: payload })
      );

      expect(newState.searchedDistributors.length).toEqual(1);
      expect(newState.isSearchDistributorsSuccess).toBeFalsy();
      expect(newState.isSearchDistributorsFailed).toBeFalsy();
    });
  });

  describe('searchDistributorsSuccess', () => {
    it('should search for distributors successfully', () => {
      const dummyDistributors: Distributor[] = <any>[
        {
          distributorId: '1',
          distributorName: 'Distributor one',
        },
        {
          distributorId: '2',
          distributorName: 'Distributor two',
        },
      ];

      const newState = distributorManagementReducer(
        initialState,
        DistributorManagementActions.searchDistributorsSuccess({ payload: dummyDistributors })
      );

      expect(newState.searchedDistributors).toEqual(dummyDistributors);
    });

    it('should change search success status to true when distributors search was successful', () => {
      const dummyDistributors: Distributor[] = <any>[
        {
          distributorId: '1',
          distributorName: 'Distributor one',
        },
        {
          distributorId: '2',
          distributorName: 'Distributor two',
        },
      ];

      const newState = distributorManagementReducer(
        initialState,
        DistributorManagementActions.searchDistributorsSuccess({ payload: dummyDistributors })
      );

      expect(newState.isSearchDistributorsSuccess).toBeTruthy();
    });
  });

  describe('searchDistributorsFailure', () => {
    it('should change search failure status to true when distributors search failed', () => {
      const newState = distributorManagementReducer(
        initialState,
        DistributorManagementActions.searchDistributorsFailure()
      );

      expect(newState.isSearchDistributorsFailed).toBeTruthy();
    });
  });

  describe('submitConnectionRequest', () => {
    it('should reset submit connection success & failure states when submitting a connection request', () => {
      const newState = distributorManagementReducer(
        {
          ...initialState,
          searchedDistributors: <Distributor[]>[{ distributorId: '1' }],
          isSubmitConnectionRequestSuccess: true,
          isSubmitConnectionRequestFailed: true,
        },
        DistributorManagementActions.submitConnectionRequest({ payload: <any>{} })
      );

      expect(newState.searchedDistributors.length).toEqual(1);
      expect(newState.isSubmitConnectionRequestSuccess).toBeFalsy();
      expect(newState.isSubmitConnectionRequestFailed).toBeFalsy();
    });
  });

  describe('submitConnectionRequestSuccess', () => {
    it('should submit connection request successfully', () => {
      const dummyDistributor: Distributor = <any>{
        distributorId: '1',
        distributorName: 'Distributor one',
      };
      const payload = { distributor: dummyDistributor, accountNumber: '123', distributorMessage: 'Test' };

      const newState = distributorManagementReducer(
        {
          ...initialState,
          searchedDistributors: <Distributor[]>[{ distributorId: '1', status: DistributorStatus.Available }],
        },
        DistributorManagementActions.submitConnectionRequest({ payload: payload })
      );

      expect(newState.searchedDistributors.length).toEqual(1);
    });

    it('should change submit connection request status to true when connection submission was successful', () => {
      const dummyDistributor: Distributor = <any>{
        distributorId: '1',
        distributorName: 'Distributor one',
      };
      const newState = distributorManagementReducer(
        {
          ...initialState,
          searchedDistributors: <Distributor[]>[{ distributorId: '1', status: DistributorStatus.Available }],
        },
        DistributorManagementActions.submitConnectionRequestSuccess({
          payload: { distributor: dummyDistributor, accountNumber: '123' },
        })
      );

      expect(newState.isSubmitConnectionRequestSuccess).toBeTruthy();
    });
  });

  describe('submitConnectionRequestFailure', () => {
    it('should change submit connection request failure status to true when connection submission failed', () => {
      const newState = distributorManagementReducer(
        initialState,
        DistributorManagementActions.submitConnectionRequestFailure()
      );

      expect(newState.isSubmitConnectionRequestFailed).toBeTruthy();
    });
  });

  describe('resetSubmitConnectionRequestFlags', () => {
    it('should reset submit connection success & failure states when resetting connection request flags', () => {
      const newState = distributorManagementReducer(
        {
          ...initialState,
          searchedDistributors: <Distributor[]>[{ distributorId: '1' }],
          isSubmitConnectionRequestSuccess: true,
          isSubmitConnectionRequestFailed: true,
        },
        DistributorManagementActions.resetSubmitConnectionRequestFlags()
      );

      expect(newState.searchedDistributors.length).toEqual(1);
      expect(newState.isSubmitConnectionRequestSuccess).toBeFalsy();
      expect(newState.isSubmitConnectionRequestFailed).toBeFalsy();
    });
  });
});
