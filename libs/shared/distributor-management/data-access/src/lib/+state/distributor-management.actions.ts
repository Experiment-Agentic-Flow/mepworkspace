import { createAction, props } from '@ngrx/store';
import { Distributor } from '../models/distributor';

export enum MyDistributorsActionTypes {
  LoadMyDistributors = '[DistributorManagement] Load MyDistributors',
  LoadMyDistributorsSuccess = '[DistributorManagement] Load MyDistributors Success',
  LoadMyDistributorsFailure = '[DistributorManagement] Load MyDistributors Failure',
}

export const loadMyDistributors = createAction(
  MyDistributorsActionTypes.LoadMyDistributors
);

export const loadMyDistributorsSuccess = createAction(
  MyDistributorsActionTypes.LoadMyDistributorsSuccess,
  props<{ payload: Distributor[] }>()
);

export const loadMyDistributorsFailure = createAction(
  MyDistributorsActionTypes.LoadMyDistributorsFailure,
);
