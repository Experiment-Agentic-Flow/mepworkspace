import { DistributorStatus } from '@hcworkspace/shared/content/distributor/management/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SharedProjectsDesktopUiProjectsState, PROJECTS_FEATURE_KEY } from './projects.reducer';

// Lookup the 'Projects' feature state managed by NgRx
export const getProjectsState = createFeatureSelector<SharedProjectsDesktopUiProjectsState>(PROJECTS_FEATURE_KEY);

const getMyDistributors = createSelector(getProjectsState, (state) => state.myDistributors);
const getApprovedDistributors = createSelector(getMyDistributors, (distributors) =>
  distributors.filter((distributor) => distributor.status === DistributorStatus.Approved)
);

export const projectsQuery  = {
  getMyDistributors,
  getApprovedDistributors
};
