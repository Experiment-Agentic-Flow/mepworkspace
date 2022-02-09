import { createReducer, on, Action } from '@ngrx/store';

import * as DistributorManagementActions from './distributor-management.actions';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';

export const DISTRIBUTOR_MANAGEMENT_FEATURE_KEY = 'distributorManagement';

export interface MyDistributorsState {
  myDistributors: MyDistributor[];
}

export interface DistributorManagementPartialState {
  readonly [DISTRIBUTOR_MANAGEMENT_FEATURE_KEY]: MyDistributorsState;
}

export const initialState: MyDistributorsState = {
  myDistributors: [],
};

const reducer = createReducer(
  initialState,
  on(DistributorManagementActions.loadMyDistributors, (state, action) => ({
    ...initialState,
  })),
  on(DistributorManagementActions.loadMyDistributorsSuccess, (state, action) => ({
    ...state,
    myDistributors: action.payload,
  })),
  on(DistributorManagementActions.distributorDeleted, (state, action) => ({
    ...state,
    myDistributors: state.myDistributors.filter((distributor) => distributor.relationshipId !== action.relationshipId),
  })),
  on(DistributorManagementActions.projectDistributorDeleted, (state, action) => ({
    ...state,
    myDistributors: state.myDistributors.filter((distributor) => distributor.relationshipId !== action.relationshipId),
  }))
);

export function distributorManagementReducer(state: MyDistributorsState | undefined, action: Action) {
  return reducer(state, action);
}
