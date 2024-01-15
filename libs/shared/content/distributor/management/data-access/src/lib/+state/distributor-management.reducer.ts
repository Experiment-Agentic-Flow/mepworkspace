import { createReducer, on, Action } from '@ngrx/store';

import * as DistributorManagementActions from './distributor-management.actions';
import { ErpVendorResponse, MyDistributor, Paginated } from '@hcworkspace/shared/content/distributor/management/model';

export const DISTRIBUTOR_MANAGEMENT_FEATURE_KEY = 'distributorManagement';

export interface MyDistributorsState {
  distributors: MyDistributor[];
  myDistributors: Paginated<MyDistributor>;
  erpVendors: Paginated<ErpVendorResponse>;
  selectedRelationshipId: string;
}

export interface DistributorManagementPartialState {
  readonly [DISTRIBUTOR_MANAGEMENT_FEATURE_KEY]: MyDistributorsState;
}

export const initialState: MyDistributorsState = {
  distributors: [],
  myDistributors: undefined,
  erpVendors: undefined,
  selectedRelationshipId: undefined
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
  on(DistributorManagementActions.loadErpVendors, (state) => ({ ...state, erpVendors: undefined })),
  on(DistributorManagementActions.loadErpVendorsSuccess, (state, action) => ({
    ...state,
    erpVendors: action.erpVendors
  })),
  on(DistributorManagementActions.deleteRelationshipSuccess, (state, action) => ({
    ...state,
    distributors: state.myDistributors.items.filter((distributor) => distributor.relationshipId !== action.relationshipId),
  })),
  on(DistributorManagementActions.updateRelationshipSuccess, (state) => ({
    ...state,
    selectedRelationshipId: undefined
  })),
  on(DistributorManagementActions.selectedRelationshipId, (state, action) => ({
    ...state,
    selectedRelationshipId: action.selectedRelationshipId
  }))
);

export function distributorManagementReducer(state: MyDistributorsState | undefined, action: Action) {
  return reducer(state, action);
}
