import { createAction, props } from '@ngrx/store';
import { DistributorManagementEntity } from './distributor-management.models';

export const loadDistributorManagement = createAction('[DistributorManagement] Load DistributorManagement');

export const loadDistributorManagementSuccess = createAction(
  '[DistributorManagement] Load DistributorManagement Success',
  props<{ distributorManagement: DistributorManagementEntity[] }>()
);

export const loadDistributorManagementFailure = createAction(
  '[DistributorManagement] Load DistributorManagement Failure',
  props<{ error: any }>()
);
