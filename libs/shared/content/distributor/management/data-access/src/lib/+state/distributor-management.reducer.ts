import { createReducer, on, Action } from '@ngrx/store';

import * as DistributorManagementActions from './distributor-management.actions';
import {
  DistributorStatus,
  MyDistributor,
  SearchedDistributor,
} from '@hcworkspace/shared/content/distributor/management/model';

export const DISTRIBUTOR_MANAGEMENT_FEATURE_KEY = 'distributorManagement';

export interface MyDistributorsState {
  myDistributors: MyDistributor[];
  searchedDistributors: SearchedDistributor[];
  isDeleteDistributorSuccess: boolean;
  isDeleteDistributorFailed: boolean;
}

export interface DistributorManagementPartialState {
  readonly [DISTRIBUTOR_MANAGEMENT_FEATURE_KEY]: MyDistributorsState;
}

export const initialState: MyDistributorsState = {
  myDistributors: [],
  searchedDistributors: undefined,
  isDeleteDistributorSuccess: false,
  isDeleteDistributorFailed: false,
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

  on(DistributorManagementActions.deleteDistributor, (state, action) => ({
    ...state,
    isDeleteDistributorSuccess: false,
    isDeleteDistributorFailed: false,
  })),
  on(DistributorManagementActions.deleteDistributorSuccess, (state, action) => ({
    ...state,
    myDistributors: state.myDistributors.filter((distributor) => distributor.distributorId !== action.payload),
    isDeleteDistributorSuccess: true,
  })),
  on(DistributorManagementActions.deleteDistributorFailure, (state, action) => ({
    ...state,
    isDeleteDistributorFailed: true,
  })),
);

export function distributorManagementReducer(state: MyDistributorsState | undefined, action: Action) {
  return reducer(state, action);
}
