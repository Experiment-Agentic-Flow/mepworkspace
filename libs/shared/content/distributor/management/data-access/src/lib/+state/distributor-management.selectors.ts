import { DistributorStatus } from '@hcworkspace/shared/content/distributor/management/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DISTRIBUTOR_MANAGEMENT_FEATURE_KEY, MyDistributorsState } from './distributor-management.reducer';

const getMyDistributorsState = createFeatureSelector<MyDistributorsState>(DISTRIBUTOR_MANAGEMENT_FEATURE_KEY);

const getMyDistributors = createSelector(getMyDistributorsState, (state) => state.myDistributors);
const getApprovedDistributors = createSelector(getMyDistributors, (distributors) =>
  distributors?.items.filter((distributor) => distributor.status === DistributorStatus.Approved)
);
const getErpVendors = createSelector(getMyDistributorsState, (state) => state.erpVendors);
const getSelectedRelationshipId = createSelector(getMyDistributorsState, (state) => state.selectedRelationshipId);

export const distributorManagementQuery = {
  getMyDistributors,
  getApprovedDistributors,
  getErpVendors,
  getSelectedRelationshipId
};
