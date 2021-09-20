import { createAction, props } from '@ngrx/store';
import { MyDistributorsState, distributorManagementReducer } from './distributor-management.reducer';
import { Distributor } from '../models/distributor';
import { MyDistributorsActionTypes } from './distributor-management.actions';

describe('DistributorManagement Reducer', () => {
  let initialState: MyDistributorsState;

  describe('DistributorManagement Reducer', () => {
    beforeEach(() => {
      initialState = {
        loaded: false,
        myDistributors: [],
      };
    });

    it('loadMyDistributorsSuccess - should load MyDistributors successfully', () => {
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
      const loadMyDistributorsSuccessAction = createAction(
        MyDistributorsActionTypes.LoadMyDistributorsSuccess,
        props<{ payload: Distributor[] }>()
      );

      const newState = distributorManagementReducer(
        initialState,
        loadMyDistributorsSuccessAction({ payload: dummyDistributors })
      );

      expect(newState).toEqual({ ...initialState, loaded: true, myDistributors: dummyDistributors });
    });

    it('loadMyDistributorsFailure - should fail the load of MyDistributors', () => {
      const loadMyDistributorsFailureAction = createAction(MyDistributorsActionTypes.LoadMyDistributorsFailure);

      const newState = distributorManagementReducer(initialState, loadMyDistributorsFailureAction());
      expect(newState).toEqual({ ...initialState, loaded: false });
    });
  });
});
