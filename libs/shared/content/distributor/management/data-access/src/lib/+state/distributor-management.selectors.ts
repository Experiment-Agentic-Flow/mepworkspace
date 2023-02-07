import { DistributorStatus } from '@hcworkspace/shared/content/distributor/management/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DISTRIBUTOR_MANAGEMENT_FEATURE_KEY, MyDistributorsState } from './distributor-management.reducer';

const getMyDistributorsState = createFeatureSelector<MyDistributorsState>(DISTRIBUTOR_MANAGEMENT_FEATURE_KEY);

const getMyDistributors = createSelector(getMyDistributorsState, (state) => state.myDistributors);
const getDistributors = createSelector(getMyDistributorsState, (state) => state.distributors);
const getApprovedDistributors = createSelector(getMyDistributors, (distributors) =>
  distributors.filter((distributor) => distributor.status === DistributorStatus.Approved)
);

export const myDistributorsQuery = {
  getMyDistributors,
  getDistributors,
  getApprovedDistributors,
};
