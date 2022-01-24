import { createAction, props } from '@ngrx/store';
import { Distributor, MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';

export enum MyDistributorsActionTypes {
  LoadMyDistributors = '[DistributorManagement] Load MyDistributors',
  LoadMyDistributorsSuccess = '[DistributorManagement] Load MyDistributors Success',
  LoadMyDistributorsFailure = '[DistributorManagement] Load MyDistributors Failure',

  DeleteDistributor = '[DistributorManagement] Delete Distributor',
  DeleteDistributorsSuccess = '[DistributorManagement] Delete Distributor Success',
  DeleteDistributorsFailure = '[DistributorManagement] Delete Distributor Failure',
}

export const loadMyDistributors = createAction(MyDistributorsActionTypes.LoadMyDistributors);

export const loadMyDistributorsSuccess = createAction(
  MyDistributorsActionTypes.LoadMyDistributorsSuccess,
  props<{ payload: MyDistributor[] }>()
);

export const loadMyDistributorsFailure = createAction(MyDistributorsActionTypes.LoadMyDistributorsFailure);

export const deleteDistributor = createAction(
  MyDistributorsActionTypes.DeleteDistributor,
  props<{ payload: string }>()
);

export const deleteDistributorSuccess = createAction(
  MyDistributorsActionTypes.DeleteDistributorsSuccess,
  props<{ payload: string }>()
);

export const deleteDistributorFailure = createAction(MyDistributorsActionTypes.DeleteDistributorsFailure);
