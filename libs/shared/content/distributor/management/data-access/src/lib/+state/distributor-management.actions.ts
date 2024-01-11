import { createAction, props } from '@ngrx/store';
import {
  CreateRelationshipRequest,
  ErpVendorResponse,
  MyDistributor,
  Paginated,
  UpdateRelationshipRequest
} from '@hcworkspace/shared/content/distributor/management/model';

export enum MyDistributorsActionTypes {
  LoadMyDistributors = '[DistributorManagement] Load MyDistributors',
  LoadMyDistributorsSuccess = '[DistributorManagement] Load MyDistributors Success',
  LoadMyDistributorsFailure = '[DistributorManagement] Load MyDistributors Failure',
  DistributorDeleted = '[DistributorManagement] Distributor Deleted',
}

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
  SelectedRelationshipId = '[Relationship Manager] Selected RelationshipId'
}

export const loadMyDistributors = createAction(MyDistributorsActionTypes.LoadMyDistributors,  props<{ pageNumber: number; pageSize: number }>());

export const loadMyDistributorsSuccess = createAction(
  MyDistributorsActionTypes.LoadMyDistributorsSuccess,
  props<{ payload: Paginated<MyDistributor> }>()
);

export const loadMyDistributorsFailure = createAction(MyDistributorsActionTypes.LoadMyDistributorsFailure);

export const loadErpVendors = createAction(ContractorActionTypes.LoadErpVendors, props<{ pageNumber: number; pageSize: number }>());

export const loadErpVendorsSuccess = createAction(ContractorActionTypes.LoadErpVendorsSuccess, props<{ erpVendors: Paginated<ErpVendorResponse> }>());

export const loadErpVendorsFailure = createAction(ContractorActionTypes.LoadErpVendorsFailure, props<{ errorMessage: any }>());

export const updateRelationship = createAction(RelationshipActionType.UpdateRelationship, props<{ relationshipId: string; operations: UpdateRelationshipRequest[] }>());

export const updateRelationshipSuccess = createAction(RelationshipActionType.UpdateRelationshipSuccess);

export const updateRelationshipFailure = createAction(RelationshipActionType.UpdateRelationshipFailure, props<{ errorMessage: any }>());

export const createRelationship = createAction(RelationshipActionType.CreateRelationship, props<{ createRelationshipRequest: CreateRelationshipRequest }>());

export const createRelationshipSuccess = createAction(RelationshipActionType.CreateRelationshipSuccess, props<{ relationshipId: string }>());

export const createRelationshipFailure = createAction(RelationshipActionType.CreateRelationshipFailure, props<{ errorMessage: any }>());

export const selectedRelationshipId = createAction(RelationshipActionType.SelectedRelationshipId, props<{ selectedRelationshipId: string }>());

export const distributorDeleted = createAction(
  MyDistributorsActionTypes.DistributorDeleted,
  props<{ relationshipId: string }>()
);


