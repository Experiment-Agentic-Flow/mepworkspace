import { createAction, props } from '@ngrx/store';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';

export enum MyDistributorsActionTypes {
  LoadMyDistributors = '[DistributorManagement] Load MyDistributors',
  LoadMyDistributorsSuccess = '[DistributorManagement] Load MyDistributors Success',
  LoadMyDistributorsFailure = '[DistributorManagement] Load MyDistributors Failure',
  DistributorDeleted = '[DistributorManagement] Project Distributor Deleted',
  ProjectDistributorDeleted ="[DistributorManagement] Project Distributor Deleted",
  ProjectDistributorDeleteSuccess = '[DistributorManagement] Project Distributor Delete Success',
  ProjectDistributorDeleteFailure = '[DistributorManagement] Project Distributor Delete Failure',
}

export const loadMyDistributors = createAction(MyDistributorsActionTypes.LoadMyDistributors);

export const loadMyDistributorsSuccess = createAction(
  MyDistributorsActionTypes.LoadMyDistributorsSuccess,
  props<{ payload: MyDistributor[] }>()
);

export const loadMyDistributorsFailure = createAction(MyDistributorsActionTypes.LoadMyDistributorsFailure);

export const distributorDeleted = createAction(
  MyDistributorsActionTypes.DistributorDeleted,
  props<{ relationshipId: string }>()
);

export const projectDistributorDeleted = createAction(
  MyDistributorsActionTypes.ProjectDistributorDeleted,
  props<{ relationshipId: string }>()
);
export const projectDistributorDeleteSuccess = createAction(
  MyDistributorsActionTypes.ProjectDistributorDeleteSuccess,
  props<{ relationshipId: string }>()
);
export const projectDistributorDeleteFailure = createAction(MyDistributorsActionTypes.ProjectDistributorDeleteFailure);
