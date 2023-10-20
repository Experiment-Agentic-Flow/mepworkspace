import { DistributorStatus } from '@hcworkspace/shared/content/distributor/management/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PROJECTS_FEATURE_KEY, SxuiProjectsState } from './projects.reducer';

// Lookup the 'Projects' feature state managed by NgRx
export const getProjectsState = createFeatureSelector<SxuiProjectsState>(PROJECTS_FEATURE_KEY);

const getMyDistributors = createSelector(getProjectsState, (state) => state.myDistributors);
const getApprovedDistributors = createSelector(getMyDistributors, (distributors) =>
  distributors.filter((distributor) => distributor.status === DistributorStatus.Approved)
);
const getBom = createSelector(getProjectsState, (state) => state.bom);
const getBoms = createSelector(getProjectsState, (state) => state.boms);
const getBomsAll = createSelector(
  getProjectsState,
  (state) => ({
    ...state.boms,
    items: state.boms.items.map(bom => ({
      ...bom,
      projectName: state.projects.find(project => project.id === bom.projectId)?.name
    }))
  })
);
const getSelectedBom = createSelector(getProjectsState, (state) => state.selectedBom);
const getErpProjects = createSelector(getProjectsState, (state) => state.erpProjects);
const getBomLines = createSelector(getProjectsState, (state) => state.bomLines);
const getSearchOpenedFromState = createSelector(getProjectsState, (state) => state.searchOpenedFromBomPage);
const getSelectedBomLines = createSelector(getProjectsState, (state) => state.selectedBomLines);

export const projectsQuery = {
  getMyDistributors,
  getApprovedDistributors,
  getBoms,
  getBomsAll,
  getSelectedBom,
  getBom,
  getErpProjects,
  getBomLines,
  getSearchOpenedFromState,
  getSelectedBomLines
};
