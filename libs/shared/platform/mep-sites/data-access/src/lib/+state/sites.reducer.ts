import { Action, createReducer, on } from '@ngrx/store';
import { Site } from '@hcworkspace/shared/platform/mep-sites/model';
import {
  loadSitesSuccess,
  loadSitesFailure,
  saveSiteSuccess,
  saveSite,
  saveSiteFailure,
  deleteSite,
  deleteSiteSuccess,
  deleteSiteFailure,
  openPanel,
  closePanel,
} from './sites.actions';

export const SITES_FEATURE_KEY = 'sites';

export interface SitesState {
  sites: Site[];
  loadedSitesStatus: boolean;
  isBusy: boolean; // used for busy spinner
  isPanelOpen: boolean;
  siteFormAlteredStatus: boolean;
}

export const initialSitesState: SitesState = {
  sites: [],
  loadedSitesStatus: false,
  isBusy: false,
  isPanelOpen: false,
  siteFormAlteredStatus: false,
};

export const reducer = createReducer(
  initialSitesState,
  on(loadSitesSuccess, (state, action) => ({
    ...state,
    sites: action.payload,
    loadedSitesStatus: true,
    siteFormAlteredStatus: false,
  })),
  on(loadSitesFailure, (state) => ({
    ...state,
    loadedSitesStatus: false,
    siteFormAlteredStatus: false,
  })),
  on(saveSite, (state) => ({
    ...state,
    isBusy: true,
    isPanelOpen: true,
    siteFormAlteredStatus: false,
  })),
  on(saveSiteSuccess, (state, action) => {
    let updatesSites: Site[];
    if (state.sites.findIndex((item) => item.id === action.payload.id) > -1) {
      updatesSites = state.sites.map((item) => (item.id === action.payload.id ? action.payload : item));
    } else {
      updatesSites = [...state.sites, action.payload];
    }
    return {
      ...state,
      sites: updatesSites,
      isBusy: false,
      isPanelOpen: false,
      siteFormAlteredStatus: true,
    };
  }),
  on(saveSiteFailure, (state) => ({
    ...state,
    isBusy: false,
    isPanelOpen: true,
    siteFormAlteredStatus: false,
  })),
  on(deleteSite, (state) => ({
    ...state,
    isBusy: true,
    isPanelOpen: true,
    siteFormAlteredStatus: false,
  })),
  on(deleteSiteSuccess, (state, action) => ({
    ...state,
    sites: state.sites.filter((s) => s.id !== action.payload),
    isBusy: false,
    isPanelOpen: false,
    siteFormAlteredStatus: true,
  })),
  on(deleteSiteFailure, (state) => ({
    ...state,
    isBusy: false,
    isPanelOpen: true,
    siteFormAlteredStatus: false,
  })),
  on(openPanel, (state) => ({
    ...state,
    isPanelOpen: true,
    siteFormAlteredStatus: false,
  })),
  on(closePanel, (state) => ({
    ...state,
    isPanelOpen: false,
    siteFormAlteredStatus: false,
  }))
);

export function sitesReducer(state: SitesState | undefined, action: Action) {
  return reducer(state, action);
}
