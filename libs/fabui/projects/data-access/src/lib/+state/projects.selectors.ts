import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ProjectsState, PROJECTS_FEATURE_KEY } from './projects.reducer';

const getProjectsState = createFeatureSelector<ProjectsState>(PROJECTS_FEATURE_KEY);
const getTCProjects = createSelector(getProjectsState, (state) => state.tcProjects);
const getProjects = createSelector(getProjectsState, (state) => state.projects);
const getLatestProjectColor = createSelector(getProjectsState, (state) => state.latestProjectColor);
const getSelectedProject = createSelector(getProjectsState, (state) => state.selectedProject);
const getSelectedProjectLoading = createSelector(getProjectsState, (state) => state.selectedProjectLoading);
const getTotalProjectCount = createSelector(getProjectsState, (state) => state.totalProjectCount);
const getTotalAssembliesCount = createSelector(getProjectsState, (state) => state.totalAssembliesCount);
const getTotalActiveProjects = createSelector(getProjectsState, (state) => state.totalActiveProjects);
const getTotalAvgCompletion = createSelector(getProjectsState, (state) => state.totalAvgCompletion);
const getPagination = createSelector(getProjectsState, (state) => state.pagination);
const getLoading = createSelector(getProjectsState, (state) => state.loading);
const getError = createSelector(getProjectsState, (state) => state.error);
export const projectsQuery = {
  getTCProjects,
  getProjects,
  getLatestProjectColor,
  getSelectedProject,
  getSelectedProjectLoading,
  getTotalProjectCount,
  getTotalAssembliesCount,
  getTotalActiveProjects,
  getTotalAvgCompletion,
  getPagination,
  getLoading,
  getError,
};
