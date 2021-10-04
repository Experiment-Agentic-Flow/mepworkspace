import { createAction, props } from '@ngrx/store';
import { MyDistributorsState, distributorManagementReducer } from './distributor-management.reducer';
import { Distributor } from '../models/distributor';
import * as DistributorManagementActions from './distributor-management.actions';

describe('DistributorManagement Reducer', () => {
  let initialState: MyDistributorsState;

  beforeEach(() => {
    initialState = {
      myDistributors: [],
      isDeleteDistributorFailed: false,
      isDeleteDistributorSuccess: false,
      isLoadMyDistributorsSuccess: false,
      isLoadMyDistributorsFailed: false,
    };
  });

  describe('loadMyDistributors', () => {
    it('shoud reset to initial state when starting to load my distributors', () => {
      const newState = distributorManagementReducer(
        {
          ...initialState,
          myDistributors: <Distributor[]>[{ distributorId: '1' }],
          isDeleteDistributorSuccess: true,
          isDeleteDistributorFailed: true,
          isLoadMyDistributorsFailed: true,
          isLoadMyDistributorsSuccess: true,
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
});
