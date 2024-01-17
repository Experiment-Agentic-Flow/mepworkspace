import { createAction, props } from '@ngrx/store';
import {
  CreateRelationshipRequest,
  DistributorResponse,
  ErpVendorResponse,
  Paginated,
  RelationshipResponse,
  UpdateRelationshipRequest
} from '@hcworkspace/shared/content/distributor/management/model';

export enum ContractorActionTypes {
  LoadErpVendors = '[Contractor Integration] Load Erp Vendors',
  LoadErpVendorsSuccess = '[Contractor Integration] Load Erp Vendors Success',
  LoadErpVendorsFailure = '[Contractor Integration] Load Erp Vendors Failure',
}

export enum DistributorActionType {
  LoadDistributor = '[Distributor] Load Distributor',
  LoadDistributorSuccess = '[Distributor] Load Distributor Success',
  LoadDistributorFailure = '[Distributor] Load Distributor Failure'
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
  SelectedRelationshipId = '[Relationship Manager] Selected RelationshipId'
}

export const loadRelationships = createAction(RelationshipActionType.LoadRelationships,  props<{pageNumber: number; pageSize: number, status: string }>());

export const loadRelationshipsSuccess = createAction(
  RelationshipActionType.LoadRelationshipsSuccess,
  props<{ relationships: Paginated<RelationshipResponse> }>()
);

export const loadRelationshipsFailure = createAction(RelationshipActionType.LoadRelationshipsFailure, props<{ errorMessage: any }>());

export const loadDistributor = createAction(DistributorActionType.LoadDistributor, props<{ distributorId: string }>());

export const loadDistributorSuccess = createAction(DistributorActionType.LoadDistributorSuccess, props<{ distributor: DistributorResponse }>());

export const loadDistributorFailure = createAction(DistributorActionType.LoadDistributorFailure, props<{ errorMessage: any }>());

export const loadErpVendors = createAction(ContractorActionTypes.LoadErpVendors, props<{ pageNumber: number; pageSize: number }>());

export const loadErpVendorsSuccess = createAction(ContractorActionTypes.LoadErpVendorsSuccess, props<{ erpVendors: Paginated<ErpVendorResponse> }>());

export const loadErpVendorsFailure = createAction(ContractorActionTypes.LoadErpVendorsFailure, props<{ errorMessage: any }>());

export const updateRelationship = createAction(RelationshipActionType.UpdateRelationship, props<{ relationshipId: string; operations: UpdateRelationshipRequest[] }>());

export const updateRelationshipSuccess = createAction(RelationshipActionType.UpdateRelationshipSuccess);

export const updateRelationshipFailure = createAction(RelationshipActionType.UpdateRelationshipFailure, props<{ errorMessage: any }>());

export const createRelationship = createAction(RelationshipActionType.CreateRelationship, props<{ createRelationshipRequest: CreateRelationshipRequest }>());

export const createRelationshipSuccess = createAction(RelationshipActionType.CreateRelationshipSuccess, props<{ relationshipId: string }>());

export const createRelationshipFailure = createAction(RelationshipActionType.CreateRelationshipFailure, props<{ errorMessage: any }>());

export const deleteRelationship = createAction(RelationshipActionType.DeleteRelationship, props<{ relationshipId: string }>());

export const deleteRelationshipSuccess = createAction(RelationshipActionType.DeleteRelationshipSuccess, props<{ relationshipId: string }>());

export const deleteRelationshipFailure = createAction(RelationshipActionType.DeleteRelationshipFailure, props<{ errorMessage: any }>());

export const selectedRelationshipId = createAction(RelationshipActionType.SelectedRelationshipId, props<{ selectedRelationshipId: string }>());
