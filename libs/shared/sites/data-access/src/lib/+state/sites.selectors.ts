import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SitesState, SITES_FEATURE_KEY } from './sites.reducer';

const getSitesState = createFeatureSelector<SitesState>(SITES_FEATURE_KEY);
const getSites = createSelector(getSitesState, (state) => state.sites);
const getLoadedSitesStatus = createSelector(getSitesState, (state) => state.loadedSitesStatus);
const getStatus = createSelector(getSitesState, (state) => state.isBusy);

const getStatusPanel = createSelector(getSitesState, (state) => state.isPanelOpen);

export const sitesQuery = {
  getSites,
  getLoadedSitesStatus,
  getStatus,
  getStatusPanel,
};
