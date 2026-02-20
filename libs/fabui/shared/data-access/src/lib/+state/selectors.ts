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
const getPriorityPicklist = createSelector(getDataAccessState, (state) => state.prioirityPicklist);

export const fabQuery = {
  getLocationRegionPicklist,
  getProjectTypePicklist,
  getProjectSortPicklist,
  getBuildingTypePicklist,
  getMaterialOptionPicklist,
  getMaterialTypePicklist,
  getCountryPicklist,
  getContractTypePicklist,
  getPriorityPicklist,
};
