import { createReducer, on, Action } from '@ngrx/store';

import * as DistributorManagementActions from './distributor-management.actions';
import { Distributor } from '../..';

export const DISTRIBUTOR_MANAGEMENT_FEATURE_KEY = 'distributorManagement';

export interface MyDistributorsState {
  loaded: boolean;
  myDistributors: Distributor[];
}

export interface DistributorManagementPartialState {
  readonly [DISTRIBUTOR_MANAGEMENT_FEATURE_KEY]: MyDistributorsState;
}

export const initialState: MyDistributorsState = {
  loaded: false,
  myDistributors: []
};

const distributorManagementReducer = createReducer(
  initialState,
  on(DistributorManagementActions.loadMyDistributorsSuccess, (state, action) => ({
    ...state,
    loaded: true,
    myDistributors: action.payload,
  })),
  on(DistributorManagementActions.loadMyDistributorsFailure, (state, action) => ({
    ...state,
    loaded: false,
  })),
);

export function reducer(state: MyDistributorsState | undefined, action: Action) {
  return distributorManagementReducer(state, action);
}
