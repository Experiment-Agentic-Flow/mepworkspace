import { createAction, props } from '@ngrx/store';
import {
  ContactResponse,
  CreateContactRequest,
  CreateRelationshipRequest,
  ErpVendorResponse,
  Paginated,
  RelationshipResponse,
  UpdateRelationshipRequest,
} from '@hcworkspace/shared/content/distributor/management/model';

export enum ContractorActionTypes {
  LoadErpVendors = '[Contractor Integration] Load Erp Vendors',
  LoadErpVendorsSuccess = '[Contractor Integration] Load Erp Vendors Success',
  LoadErpVendorsFailure = '[Contractor Integration] Load Erp Vendors Failure',
}

export enum RelationshipActionType {
  UpdateRelationship = '[Relationship Manager] Update Relationship',
  UpdateRelationshipSuccess = '[Relationship Manager] Update Relationship Success',
  UpdateRelationshipFailure = '[Relationship Manager] Update Relationship Failure',
  CreateRelationship = '[Relationship Manager] Create Relationship',
  CreateRelationshipSuccess = '[Relationship Manager] Create Relationship Success',
  CreateRelationshipFailure = '[Relationship Manager] Create Relationship Failure',
  DeleteRelationship = '[Relationship Manager] Delete Relationship',
  DeleteRelationshipSuccess = '[Relationship Manager] Delete Relationship Success',
  DeleteRelationshipFailure = '[Relationship Manager] Delete Relationship Failure',
  LoadRelationships = '[Relationship Manager] Load Relationships',
  LoadRelationshipsSuccess = '[Relationship Manager] Load Relationships Success',
  LoadRelationshipsFailure = '[Relationship Manager] Load Relationships Failure',
  SelectedRelationship = '[Relationship Manager] Selected Relationship',
}

export enum ContactActionType {
  LoadContacts = '[Relationship Manager] Load Contacts',
  LoadContactsSuccess = '[Relationship Manager] Load Contacts Success',
  LoadContactsFailure = '[Relationship Manager] Load Contacts Failure',
  CreateContact = '[Relationship Manager] Create Contact',
  CreateContactSuccess = '[Relationship Manager] Create Contact Success',
  CreateContactFailure = '[Relationship Manager] Create Contact Failure',
  DeleteContact = '[Relationship Manager] Delete Contact',
  DeleteContactSuccess = '[Relationship Manager] Delete Contact Success',
  DeleteContactFailure = '[Relationship Manager] Delete Contact Failure',
}

export const loadRelationships = createAction(
  RelationshipActionType.LoadRelationships,
  props<{ pageNumber: number; pageSize: number; status: string }>()
);

export const loadRelationshipsSuccess = createAction(
  RelationshipActionType.LoadRelationshipsSuccess,
  props<{ relationships: Paginated<RelationshipResponse> }>()
);

export const loadRelationshipsFailure = createAction(
  RelationshipActionType.LoadRelationshipsFailure,
  props<{ errorMessage: any }>()
);

export const loadErpVendors = createAction(
  ContractorActionTypes.LoadErpVendors,
  props<{ pageNumber: number; pageSize: number }>()
);

export const loadErpVendorsSuccess = createAction(
  ContractorActionTypes.LoadErpVendorsSuccess,
  props<{ erpVendors: Paginated<ErpVendorResponse> }>()
);

export const loadErpVendorsFailure = createAction(
  ContractorActionTypes.LoadErpVendorsFailure,
  props<{ errorMessage: any }>()
);

export const updateRelationship = createAction(
  RelationshipActionType.UpdateRelationship,
  props<{ relationshipId: string; operations: UpdateRelationshipRequest[] }>()
);

export const updateRelationshipSuccess = createAction(RelationshipActionType.UpdateRelationshipSuccess);

export const updateRelationshipFailure = createAction(
  RelationshipActionType.UpdateRelationshipFailure,
  props<{ errorMessage: any }>()
);

export const createRelationship = createAction(
  RelationshipActionType.CreateRelationship,
  props<{ createRelationshipRequest: CreateRelationshipRequest }>()
);

export const createRelationshipSuccess = createAction(
  RelationshipActionType.CreateRelationshipSuccess,
  props<{ relationshipId: string }>()
);

export const createRelationshipFailure = createAction(
  RelationshipActionType.CreateRelationshipFailure,
  props<{ errorMessage: any }>()
);

export const deleteRelationship = createAction(
  RelationshipActionType.DeleteRelationship,
  props<{ relationshipId: string }>()
);

export const deleteRelationshipSuccess = createAction(
  RelationshipActionType.DeleteRelationshipSuccess,
  props<{ relationshipId: string }>()
);

export const deleteRelationshipFailure = createAction(
  RelationshipActionType.DeleteRelationshipFailure,
  props<{ errorMessage: any }>()
);

export const selectedRelationship = createAction(
  RelationshipActionType.SelectedRelationship,
  props<{ selectedRelationship: any }>()
);

export const loadContacts = createAction(
  ContactActionType.LoadContacts,
  props<{ pageNumber: number; pageSize: number; distributorId: string }>()
);

export const loadContactsSuccess = createAction(
  ContactActionType.LoadContactsSuccess,
  props<{ contacts: Paginated<ContactResponse> }>()
);

export const loadContactsFailure = createAction(ContactActionType.LoadContactsFailure, props<{ errorMessage: any }>());

export const createContact = createAction(
  ContactActionType.CreateContact,
  props<{ createContactRequest: CreateContactRequest }>()
);

export const createContactSuccess = createAction(
  ContactActionType.CreateContactSuccess,
  props<{ contactId: string }>()
);

export const createContactFailure = createAction(
  ContactActionType.CreateContactFailure,
  props<{ errorMessage: any }>()
);

export const deleteContact = createAction(ContactActionType.DeleteContact, props<{ contactId: string }>());

export const deleteContactSuccess = createAction(
  ContactActionType.DeleteContactSuccess,
  props<{ contactId: string }>()
);

export const deleteContactFailure = createAction(
  ContactActionType.DeleteContactFailure,
  props<{ errorMessage: any }>()
);
