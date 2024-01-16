import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DISTRIBUTOR_MANAGEMENT_FEATURE_KEY, MyDistributorsState } from './distributor-management.reducer';

const getMyDistributorsState = createFeatureSelector<MyDistributorsState>(DISTRIBUTOR_MANAGEMENT_FEATURE_KEY);

const getRelationships = createSelector(getMyDistributorsState, (state) => state.relationships);
const getDistributor = createSelector(getMyDistributorsState, (state) => state.distributor);
const getErpVendors = createSelector(getMyDistributorsState, (state) => state.erpVendors);
const getSelectedRelationshipId = createSelector(getMyDistributorsState, (state) => state.selectedRelationshipId);

export const distributorManagementQuery = {
  getRelationships,
  getDistributor,
  getErpVendors,
  getSelectedRelationshipId
};
