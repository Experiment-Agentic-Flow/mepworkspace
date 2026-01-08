import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DataAccessState, FABUI_FEATURE_KEY } from './reducer';

const getDataAccessState = createFeatureSelector<DataAccessState>(FABUI_FEATURE_KEY);

const getLocationRegionPicklist = createSelector(getDataAccessState, (state) => state.locationRegionPicklist);
const getProjectTypePicklist = createSelector(getDataAccessState, (state) => state.projectTypePicklist);
const getProjectSortPicklist = createSelector(getDataAccessState, (state) => state.projectSortPicklist);
const getBuildingTypePicklist = createSelector(getDataAccessState, (state) => state.buildingTypePicklist);
const getMaterialOptionPicklist = createSelector(getDataAccessState, (state) => state.materialOptionPicklist);
const getMaterialTypePicklist = createSelector(getDataAccessState, (state) => state.materialTypePicklist);
const getCountryPicklist = createSelector(getDataAccessState, (state) => state.countryPicklist);
const getContractTypePicklist = createSelector(getDataAccessState, (state) => state.contractTypePicklist);

// *** IMPORTANT ***
// The following are currently only used by the Sandbox projects-demo componentand and will be dropped in the future...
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
  getLocationRegionPicklist,
  getProjectTypePicklist,
  getProjectSortPicklist,
  getBuildingTypePicklist,
  getMaterialOptionPicklist,
  getMaterialTypePicklist,
  getCountryPicklist,
  getContractTypePicklist,

  // *** IMPORTANT ***
  // The following are currently only used by the Sandbox projects-demo componentand and will be dropped in the future...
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
