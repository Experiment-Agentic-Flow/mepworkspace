import { createReducer, on, Action } from '@ngrx/store';

import * as DistributorManagementActions from './distributor-management.actions';
import {
  ContactResponse,
  ErpVendorResponse,
  Paginated,
  RelationshipResponse,
} from '@hcworkspace/shared/content/distributor/management/model';

export const DISTRIBUTOR_MANAGEMENT_FEATURE_KEY = 'distributorManagement';

export interface MyDistributorsState {
  relationships: Paginated<RelationshipResponse>;
  erpVendors: Paginated<ErpVendorResponse>;
  contacts: Paginated<ContactResponse>;
  selectedRelationship: any;
}

export interface DistributorManagementPartialState {
  readonly [DISTRIBUTOR_MANAGEMENT_FEATURE_KEY]: MyDistributorsState;
}

export const initialState: MyDistributorsState = {
  relationships: undefined,
  erpVendors: undefined,
  contacts: undefined,
  selectedRelationship: undefined,
};

const reducer = createReducer(
  initialState,
  on(DistributorManagementActions.loadRelationships, (state) => ({
    ...state,
    relationships: undefined,
  })),
  on(DistributorManagementActions.loadRelationshipsSuccess, (state, action) => ({
    ...state,
    relationships: action.relationships,
  })),
  on(DistributorManagementActions.loadErpVendors, (state) => ({ ...state, erpVendors: undefined })),
  on(DistributorManagementActions.loadErpVendorsSuccess, (state, action) => ({
    ...state,
    erpVendors: action.erpVendors,
  })),
  on(DistributorManagementActions.loadContacts, (state) => ({
    ...state,
    contacts: undefined,
  })),
  on(DistributorManagementActions.loadContactsSuccess, (state, action) => ({
    ...state,
    contacts: action.contacts,
  })),
  on(DistributorManagementActions.deleteRelationshipSuccess, (state, action) => ({
    ...state,
    relationships: {
      ...state.relationships,
      items: state.relationships.items.filter((relationship) => relationship.id !== action.relationshipId),
    },
  })),
  on(DistributorManagementActions.deleteContactSuccess, (state, action) => ({
    ...state,
    contacts: {
      ...state.contacts,
      items: state.contacts?.items.filter((contact) => contact.id !== action.contactId),
      itemCount: state.contacts?.itemCount - 1,
      totalItems: state.contacts?.totalItems - 1,
    },
  })),
  on(DistributorManagementActions.updateRelationshipSuccess, (state) => ({
    ...state,
    selectedRelationship: undefined,
  })),
  on(DistributorManagementActions.selectedRelationship, (state, action) => ({
    ...state,
    selectedRelationship: action.selectedRelationship,
  }))
);

export function distributorManagementReducer(state: MyDistributorsState | undefined, action: Action) {
  return reducer(state, action);
}
