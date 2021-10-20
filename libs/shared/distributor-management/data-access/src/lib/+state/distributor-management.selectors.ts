import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DISTRIBUTOR_MANAGEMENT_FEATURE_KEY, MyDistributorsState } from './distributor-management.reducer';

const getMyDistributorsState = createFeatureSelector<MyDistributorsState>(DISTRIBUTOR_MANAGEMENT_FEATURE_KEY);

const getMyDistributors = createSelector(getMyDistributorsState, (state) => state.myDistributors);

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

const getIsSubmitConnectionRequestSuccess = createSelector(
  getMyDistributorsState,
  (state) => state.isSubmitConnectionRequestSuccess
);
const getIsSubmitConnectionRequestFailed = createSelector(
  getMyDistributorsState,
  (state) => state.isSubmitConnectionRequestFailed
);

export const myDistributorsQuery = {
  getMyDistributors,
  getSearchedDistributors,
  getIsSearchDistributorSuccess,
  getIsSearchDistributorFailed,
  getIsDeleteDistributorSuccess,
  getIsDeleteDistributorFailed,
  getIsSubmitConnectionRequestSuccess,
  getIsSubmitConnectionRequestFailed,
};
