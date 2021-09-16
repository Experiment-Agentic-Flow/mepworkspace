import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  DISTRIBUTOR_MANAGEMENT_FEATURE_KEY,
  State,
  DistributorManagementPartialState,
  distributorManagementAdapter,
} from './distributor-management.reducer';

// Lookup the 'DistributorManagement' feature state managed by NgRx
export const getDistributorManagementState = createFeatureSelector<DistributorManagementPartialState, State>(
  DISTRIBUTOR_MANAGEMENT_FEATURE_KEY
);

const { selectAll, selectEntities } = distributorManagementAdapter.getSelectors();

export const getDistributorManagementLoaded = createSelector(
  getDistributorManagementState,
  (state: State) => state.loaded
);

export const getDistributorManagementError = createSelector(
  getDistributorManagementState,
  (state: State) => state.error
);

export const getAllDistributorManagement = createSelector(getDistributorManagementState, (state: State) =>
  selectAll(state)
);

export const getDistributorManagementEntities = createSelector(getDistributorManagementState, (state: State) =>
  selectEntities(state)
);

export const getSelectedId = createSelector(getDistributorManagementState, (state: State) => state.selectedId);

export const getSelected = createSelector(
  getDistributorManagementEntities,
  getSelectedId,
  (entities, selectedId) => selectedId && entities[selectedId]
);
