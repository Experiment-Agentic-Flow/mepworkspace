import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ProjectsState, PROJECTS_FEATURE_KEY } from './projects.reducer';

const getProjectsState = createFeatureSelector<ProjectsState>(PROJECTS_FEATURE_KEY);
const getProjects = createSelector(getProjectsState, (state) => state.projects);
const getTotalProjectCount = createSelector(getProjectsState, (state) => state.totalProjectCount);
const getTotalActiveProjects = createSelector(getProjectsState, (state) => state.totalActiveProjects);
const getTotalAvgCompletion = createSelector(getProjectsState, (state) => state.totalAvgCompletion);
const getLoading = createSelector(getProjectsState, (state) => state.loading);
const getError = createSelector(getProjectsState, (state) => state.error);
export const projectsQuery = {
  getProjects,
  getTotalProjectCount,
  getTotalActiveProjects,
  getTotalAvgCompletion,
  getLoading,
  getError,
};
