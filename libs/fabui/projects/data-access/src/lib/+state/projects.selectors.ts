import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ProjectsState, PROJECTS_FEATURE_KEY } from './reducer';

const getProjectsState = createFeatureSelector<ProjectsState>(PROJECTS_FEATURE_KEY);
const getSampleStrings = createSelector(getProjectsState, (state) => state.sampleStrings);
const getProjects = createSelector(getProjectsState, (state) => state.projects);
const getTotalProjectCount = createSelector(getProjectsState, (state) => state.totalProjectCount);
const getTotalActiveProjects = createSelector(getProjectsState, (state) => state.totalActiveProjects);
const getTotalAvgCompletion = createSelector(getProjectsState, (state) => state.totalAvgCompletion);
const getUsers = createSelector(getProjectsState, (state) => state.users);
const getTasks = createSelector(getProjectsState, (state) => state.tasks);
const getLoading = createSelector(getProjectsState, (state) => state.loading);
const getError = createSelector(getProjectsState, (state) => state.error);
export const fabQuery = {
  getSampleStrings,
  getProjects,
  getTotalProjectCount,
  getTotalActiveProjects,
  getTotalAvgCompletion,
  getUsers,
  getTasks,
  getLoading,
  getError,
};
