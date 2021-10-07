import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DISTRIBUTOR_MANAGEMENT_FEATURE_KEY, MyDistributorsState } from './distributor-management.reducer';

const getMyDistributorsState = createFeatureSelector<MyDistributorsState>(DISTRIBUTOR_MANAGEMENT_FEATURE_KEY);
const getMyDistributors = createSelector(getMyDistributorsState, (state) => state.myDistributors);
const getIsDeleteDistributorSuccess = createSelector(
  getMyDistributorsState,
  (state) => state.isDeleteDistributorSuccess
);
const getIsDeleteDistributorFailed = createSelector(getMyDistributorsState, (state) => state.isDeleteDistributorFailed);

export const myDistributorsQuery = {
  getMyDistributors,
  getIsDeleteDistributorSuccess,
  getIsDeleteDistributorFailed,
};
