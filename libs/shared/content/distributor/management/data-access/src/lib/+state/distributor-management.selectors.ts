import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DISTRIBUTOR_MANAGEMENT_FEATURE_KEY, MyDistributorsState } from './distributor-management.reducer';

const getMyDistributorsState = createFeatureSelector<MyDistributorsState>(DISTRIBUTOR_MANAGEMENT_FEATURE_KEY);

const getRelationships = createSelector(getMyDistributorsState, (state) => state.relationships);
const getErpVendors = createSelector(getMyDistributorsState, (state) => state.erpVendors);
const getContacts = createSelector(getMyDistributorsState, (state) => state.contacts);
const getSelectedRelationship = createSelector(getMyDistributorsState, (state) => state.selectedRelationship);

export const distributorManagementQuery = {
  getRelationships,
  getErpVendors,
  getContacts,
  getSelectedRelationship,
};
