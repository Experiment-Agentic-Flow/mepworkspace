// *** IMPORTANT ***
// shared/data-access is currently only used by the Sandbox projects-demo component.
// The selectors below will be dropped in the future.

import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DataAccessState, FABUI_FEATURE_KEY } from './reducer';

const getDataAccessState = createFeatureSelector<DataAccessState>(FABUI_FEATURE_KEY);
const getSampleStrings = createSelector(getDataAccessState, (state) => state.sampleStrings);
const getProjects = createSelector(getDataAccessState, (state) => state.projects);
const getTotalProjectCount = createSelector(getDataAccessState, (state) => state.totalProjectCount);
const getTotalActiveProjects = createSelector(getDataAccessState, (state) => state.totalActiveProjects);
const getTotalAvgCompletion = createSelector(getDataAccessState, (state) => state.totalAvgCompletion);
const getUsers = createSelector(getDataAccessState, (state) => state.users);
const getTasks = createSelector(getDataAccessState, (state) => state.tasks);
const getLoading = createSelector(getDataAccessState, (state) => state.loading);
const getError = createSelector(getDataAccessState, (state) => state.error);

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
