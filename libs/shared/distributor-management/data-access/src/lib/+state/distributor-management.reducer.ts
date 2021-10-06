import { createReducer, on, Action } from '@ngrx/store';

import * as DistributorManagementActions from './distributor-management.actions';
import { Distributor } from '@hcworkspace/shared/distributor-management/model';

export const DISTRIBUTOR_MANAGEMENT_FEATURE_KEY = 'distributorManagement';

export interface MyDistributorsState {
  myDistributors: Distributor[];
  isLoadMyDistributorsSuccess: boolean;
  isLoadMyDistributorsFailed: boolean;
  isDeleteDistributorSuccess: boolean;
  isDeleteDistributorFailed: boolean;
}

export interface DistributorManagementPartialState {
  readonly [DISTRIBUTOR_MANAGEMENT_FEATURE_KEY]: MyDistributorsState;
}

export const initialState: MyDistributorsState = {
  myDistributors: [],
  isLoadMyDistributorsSuccess: false,
  isLoadMyDistributorsFailed: false,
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
    isLoadMyDistributorsSuccess: true,
  })),
  on(DistributorManagementActions.loadMyDistributorsFailure, (state, action) => ({
    ...state,
    isLoadMyDistributorsFailed: true,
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
  }))
);

export function distributorManagementReducer(state: MyDistributorsState | undefined, action: Action) {
  return reducer(state, action);
}
