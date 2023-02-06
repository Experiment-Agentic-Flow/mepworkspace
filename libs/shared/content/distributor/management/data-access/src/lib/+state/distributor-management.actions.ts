import { createAction, props } from '@ngrx/store';
import { MyDistributor, Paginated } from '@hcworkspace/shared/content/distributor/management/model';

export enum MyDistributorsActionTypes {
  LoadMyDistributors = '[DistributorManagement] Load MyDistributors',
  LoadMyDistributorsSuccess = '[DistributorManagement] Load MyDistributors Success',
  LoadMyDistributorsFailure = '[DistributorManagement] Load MyDistributors Failure',
  LoadDistributors = '[DistributorManagement] Load Distributors',
  LoadDistributorsSuccess = '[DistributorManagement] Load Distributors Success',
  LoadDistributorsFailure = '[DistributorManagement] Load Distributors Failure',
  DistributorDeleted = '[DistributorManagement] Distributor Deleted',
}

export const loadMyDistributors = createAction(MyDistributorsActionTypes.LoadMyDistributors);

export const loadMyDistributorsSuccess = createAction(
  MyDistributorsActionTypes.LoadMyDistributorsSuccess,
  props<{ payload: MyDistributor[] }>()
);

export const loadMyDistributorsFailure = createAction(MyDistributorsActionTypes.LoadMyDistributorsFailure);

export const loadDistributors = createAction(MyDistributorsActionTypes.LoadDistributors,  props<{ pageNumber: number; pageSize: number }>());

export const loadDistributorsSuccess = createAction(
  MyDistributorsActionTypes.LoadDistributorsSuccess,
  props<{ payload: Paginated<MyDistributor> }>()
);

export const loadDistributorsFailure = createAction(MyDistributorsActionTypes.LoadDistributorsFailure);

export const distributorDeleted = createAction(
  MyDistributorsActionTypes.DistributorDeleted,
  props<{ relationshipId: string }>()
);


