import { createAction, props } from '@ngrx/store';
import { MyDistributor, Paginated } from '@hcworkspace/shared/content/distributor/management/model';

export enum MyDistributorsActionTypes {
  LoadMyDistributors = '[DistributorManagement] Load MyDistributors',
  LoadMyDistributorsSuccess = '[DistributorManagement] Load MyDistributors Success',
  LoadMyDistributorsFailure = '[DistributorManagement] Load MyDistributors Failure',
  DistributorDeleted = '[DistributorManagement] Distributor Deleted',
}

export const loadMyDistributors = createAction(MyDistributorsActionTypes.LoadMyDistributors,  props<{ pageNumber: number; pageSize: number }>());

export const loadMyDistributorsSuccess = createAction(
  MyDistributorsActionTypes.LoadMyDistributorsSuccess,
  props<{ payload: Paginated<MyDistributor> }>()
);

export const loadMyDistributorsFailure = createAction(MyDistributorsActionTypes.LoadMyDistributorsFailure);

export const distributorDeleted = createAction(
  MyDistributorsActionTypes.DistributorDeleted,
  props<{ relationshipId: string }>()
);


