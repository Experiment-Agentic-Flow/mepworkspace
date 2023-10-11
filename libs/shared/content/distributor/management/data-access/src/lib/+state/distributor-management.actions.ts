import { createAction, props } from '@ngrx/store';
import { ErpVendorResponse, MyDistributor, Paginated } from '@hcworkspace/shared/content/distributor/management/model';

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

export const loadMyDistributors = createAction(MyDistributorsActionTypes.LoadMyDistributors,  props<{ pageNumber: number; pageSize: number }>());

export const loadMyDistributorsSuccess = createAction(
  MyDistributorsActionTypes.LoadMyDistributorsSuccess,
  props<{ payload: Paginated<MyDistributor> }>()
);

export const loadMyDistributorsFailure = createAction(MyDistributorsActionTypes.LoadMyDistributorsFailure);

export const loadErpVendors = createAction(ContractorActionTypes.LoadErpVendors, props<{ pageNumber: number; pageSize: number }>());

export const loadErpVendorsSuccess = createAction(ContractorActionTypes.LoadErpVendorsSuccess, props<{ erpVendors: Paginated<ErpVendorResponse> }>());

export const loadErpVendorsFailure = createAction(ContractorActionTypes.LoadErpVendorsFailure, props<{ errorMessage: any }>());

export const distributorDeleted = createAction(
  MyDistributorsActionTypes.DistributorDeleted,
  props<{ relationshipId: string }>()
);


