import { createReducer, on, Action } from '@ngrx/store';

import * as DistributorManagementActions from './distributor-management.actions';
import { DistributorResponse, ErpVendorResponse, Paginated, RelationshipResponse } from '@hcworkspace/shared/content/distributor/management/model';

export const DISTRIBUTOR_MANAGEMENT_FEATURE_KEY = 'distributorManagement';

export interface MyDistributorsState {
  relationships: Paginated<RelationshipResponse>;
  distributor: DistributorResponse;
  erpVendors: Paginated<ErpVendorResponse>;
  selectedRelationshipId: string;
}

export interface DistributorManagementPartialState {
  readonly [DISTRIBUTOR_MANAGEMENT_FEATURE_KEY]: MyDistributorsState;
}

export const initialState: MyDistributorsState = {
  relationships: undefined,
  distributor: undefined,
  erpVendors: undefined,
  selectedRelationshipId: undefined
};

const reducer = createReducer(
  initialState,
  on(DistributorManagementActions.loadRelationships, (state, action) => ({
    ...initialState,
  })),
  on(DistributorManagementActions.loadRelationshipsSuccess, (state, action) => ({
    ...state,
    relationships: action.relationships,
  })),
  on(DistributorManagementActions.loadErpVendors, (state) => ({ ...state, erpVendors: undefined })),
  on(DistributorManagementActions.loadErpVendorsSuccess, (state, action) => ({
    ...state,
    erpVendors: action.erpVendors
  })),
  on(DistributorManagementActions.deleteRelationshipSuccess, (state, action) => ({
    ...state,
    relationships: { ...state.relationships, items: state.relationships.items.filter((relationship) => relationship.id !== action.relationshipId) },
  })),
  on(DistributorManagementActions.updateRelationshipSuccess, (state) => ({
    ...state,
    selectedRelationshipId: undefined
  })),
  on(DistributorManagementActions.selectedRelationshipId, (state, action) => ({
    ...state,
    selectedRelationshipId: action.selectedRelationshipId
  })),
  on(DistributorManagementActions.loadDistributor, (state) => ({ ...state, distributor: undefined })),
  on(DistributorManagementActions.loadDistributorSuccess, (state, action) => ({
    ...state,
    distributor: action.distributor
  }))
);

export function distributorManagementReducer(state: MyDistributorsState | undefined, action: Action) {
  return reducer(state, action);
}
