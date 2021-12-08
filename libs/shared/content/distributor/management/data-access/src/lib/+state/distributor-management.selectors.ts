import { DistributorStatus } from '@hcworkspace/shared/content/distributor/management/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DISTRIBUTOR_MANAGEMENT_FEATURE_KEY, MyDistributorsState } from './distributor-management.reducer';

const getMyDistributorsState = createFeatureSelector<MyDistributorsState>(DISTRIBUTOR_MANAGEMENT_FEATURE_KEY);

const getMyDistributors = createSelector(getMyDistributorsState, (state) => state.myDistributors);
const getApprovedDistributors = createSelector(getMyDistributors, (distributors) =>
  distributors.filter(distributor => distributor.status === DistributorStatus.Approved)
);

const getSearchedDistributors = createSelector(getMyDistributorsState, (state) => state.searchedDistributors);
const getIsSearchDistributorSuccess = createSelector(
  getMyDistributorsState,
  (state) => state.isSearchDistributorsSuccess
);
const getIsSearchDistributorFailed = createSelector(
  getMyDistributorsState,
  (state) => state.isSearchDistributorsFailed
);

const getIsDeleteDistributorSuccess = createSelector(
  getMyDistributorsState,
  (state) => state.isDeleteDistributorSuccess
);
const getIsDeleteDistributorFailed = createSelector(getMyDistributorsState, (state) => state.isDeleteDistributorFailed);

export const myDistributorsQuery = {
  getMyDistributors,
  getApprovedDistributors,
  getSearchedDistributors,
  getIsSearchDistributorSuccess,
  getIsSearchDistributorFailed,
  getIsDeleteDistributorSuccess,
  getIsDeleteDistributorFailed,
};
