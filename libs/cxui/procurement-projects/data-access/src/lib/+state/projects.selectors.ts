import { DistributorStatus } from '@hcworkspace/shared/content/distributor/management/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CxuiProjectsState, PROJECTS_FEATURE_KEY } from './projects.reducer';

// Lookup the 'Projects' feature state managed by NgRx
export const getProjectsState = createFeatureSelector<CxuiProjectsState>(PROJECTS_FEATURE_KEY);

const getMyDistributors = createSelector(getProjectsState, (state) => state.myDistributors);
const getApprovedDistributors = createSelector(getMyDistributors, (distributors) =>
  distributors.filter((distributor) => distributor.status === DistributorStatus.Approved)
);
const getBoms = createSelector(getProjectsState, (state) => state.boms);

export const myProjectsQuery = {
  getMyDistributors,
  getApprovedDistributors,
  getBoms,
};
