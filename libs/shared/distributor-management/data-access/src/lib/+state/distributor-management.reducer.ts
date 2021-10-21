import { createReducer, on, Action } from '@ngrx/store';

import * as DistributorManagementActions from './distributor-management.actions';
import { Distributor, DistributorStatus } from '@hcworkspace/shared/distributor-management/model';

export const DISTRIBUTOR_MANAGEMENT_FEATURE_KEY = 'distributorManagement';

export interface MyDistributorsState {
  myDistributors: Distributor[];
  searchedDistributors: Distributor[];
  isLoadMyDistributorsSuccess: boolean;
  isLoadMyDistributorsFailed: boolean;
  isDeleteDistributorSuccess: boolean;
  isDeleteDistributorFailed: boolean;
  isSearchDistributorsSuccess: boolean;
  isSearchDistributorsFailed: boolean;
  isSubmitConnectionRequestSuccess: boolean;
  isSubmitConnectionRequestFailed: boolean;
}

export interface DistributorManagementPartialState {
  readonly [DISTRIBUTOR_MANAGEMENT_FEATURE_KEY]: MyDistributorsState;
}

export const initialState: MyDistributorsState = {
  myDistributors: [],
  searchedDistributors: undefined,
  isLoadMyDistributorsSuccess: false,
  isLoadMyDistributorsFailed: false,
  isDeleteDistributorSuccess: false,
  isDeleteDistributorFailed: false,
  isSearchDistributorsSuccess: false,
  isSearchDistributorsFailed: false,
  isSubmitConnectionRequestSuccess: false,
  isSubmitConnectionRequestFailed: false,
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
  })),

  on(DistributorManagementActions.searchDistributors, (state, action) => ({
    ...state,
    isSearchDistributorsSuccess: false,
    isSearchDistributorsFailed: false,
  })),
  on(DistributorManagementActions.searchDistributorsSuccess, (state, action) => ({
    ...state,
    searchedDistributors: action.payload,
    isSearchDistributorsSuccess: true,
  })),
  on(DistributorManagementActions.searchDistributorsFailure, (state, action) => ({
    ...state,
    isSearchDistributorsFailed: true,
  })),

  on(DistributorManagementActions.submitConnectionRequest, (state, action) => ({
    ...state,
    isSubmitConnectionRequestSuccess: false,
    isSubmitConnectionRequestFailed: false,
  })),
  on(DistributorManagementActions.submitConnectionRequestSuccess, (state, action) => {
    const newSearchedDistributors = [...state.searchedDistributors];
    const index = state.searchedDistributors.findIndex(
      (distributor) => distributor.distributorId === action.payload.distributor.distributorId
    );
    if (index >= 0) {
      // Preserve row selection by using the existing distributor in searchedDistributors[]
      const selectedDistributor = state.searchedDistributors.find(
        (distributor) => distributor.distributorId === action.payload.distributor.distributorId
      );
      selectedDistributor.status = DistributorStatus.Submitted;
      newSearchedDistributors[index] = selectedDistributor;
    }
    return {
      ...state,
      searchedDistributors: newSearchedDistributors,
      isSubmitConnectionRequestSuccess: true,
    };
  }),
  on(DistributorManagementActions.submitConnectionRequestFailure, (state, action) => ({
    ...state,
    isSubmitConnectionRequestFailed: true,
  })),
  on(DistributorManagementActions.resetSubmitConnectionRequestFlags, (state, action) => ({
    ...state,
    isSubmitConnectionRequestSuccess: false,
    isSubmitConnectionRequestFailed: false,
  }))
);

export function distributorManagementReducer(state: MyDistributorsState | undefined, action: Action) {
  return reducer(state, action);
}
