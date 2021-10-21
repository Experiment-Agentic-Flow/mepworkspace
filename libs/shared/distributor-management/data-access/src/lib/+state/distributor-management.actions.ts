import { createAction, props } from '@ngrx/store';
import { Distributor } from '@hcworkspace/shared/distributor-management/model';

export enum MyDistributorsActionTypes {
  LoadMyDistributors = '[DistributorManagement] Load MyDistributors',
  LoadMyDistributorsSuccess = '[DistributorManagement] Load MyDistributors Success',
  LoadMyDistributorsFailure = '[DistributorManagement] Load MyDistributors Failure',

  DeleteDistributor = '[DistributorManagement] Delete Distributor',
  DeleteDistributorsSuccess = '[DistributorManagement] Delete Distributor Success',
  DeleteDistributorsFailure = '[DistributorManagement] Delete Distributor Failure',

  SearchDistributors = '[DistributorManagement] Search Distributors',
  SearchDistributorsSuccess = '[DistributorManagement] Search Distributors Success',
  SearchDistributorsFailure = '[DistributorManagement] Search Distributors Failure',

  SubmitConnectionRequest = '[DistributorManagement] Submit Connection Request',
  SubmitConnectionRequestSuccess = '[DistributorManagement] Submit Connection Request Success',
  SubmitConnectionRequestFailure = '[DistributorManagement] Submit Connection Request Failure',
  ResetSubmitConnectionRequestFlags = '[DistributorManagement] Reset Submit Connection Request Flags',
}

export const loadMyDistributors = createAction(MyDistributorsActionTypes.LoadMyDistributors);

export const loadMyDistributorsSuccess = createAction(
  MyDistributorsActionTypes.LoadMyDistributorsSuccess,
  props<{ payload: Distributor[] }>()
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

export const searchDistributors = createAction(
  MyDistributorsActionTypes.SearchDistributors,
  props<{ payload: { zipCode: string; distance: string; industry: string } }>()
);

export const searchDistributorsSuccess = createAction(
  MyDistributorsActionTypes.SearchDistributorsSuccess,
  props<{ payload: Distributor[] }>()
);

export const searchDistributorsFailure = createAction(MyDistributorsActionTypes.SearchDistributorsFailure);

export const submitConnectionRequest = createAction(
  MyDistributorsActionTypes.SubmitConnectionRequest,
  props<{ payload: { distributor: Distributor; accountNumber: string; distributorMessage: string } }>()
);

export const submitConnectionRequestSuccess = createAction(
  MyDistributorsActionTypes.SubmitConnectionRequestSuccess,
  props<{ payload: { distributor: Distributor; accountNumber: string } }>()
);

export const submitConnectionRequestFailure = createAction(MyDistributorsActionTypes.SubmitConnectionRequestFailure);

export const resetSubmitConnectionRequestFlags = createAction(
  MyDistributorsActionTypes.ResetSubmitConnectionRequestFlags
);
