import { Action, createReducer, on } from '@ngrx/store';
import { Site } from '../models/site';
import {
  loadSitesSuccess,
  loadSitesFailure,
  saveSiteSuccess,
  saveSite,
  saveSiteFailure,
  deleteSite,
  deleteSiteSuccess,
  deleteSiteFailure
} from './sites.actions';

export const SITES_FEATURE_KEY = 'sites';

export interface SitesState {
  sites: Site[];
  loadedSitesStatus: boolean;
  isBusy: boolean; // used for busy spinner
}

export const initialSitesState: SitesState = {
  sites: [],
  loadedSitesStatus: false,
  isBusy: false
};

export const reducer = createReducer(
  initialSitesState,
  on(loadSitesSuccess, (state, action) => ({
    ...state,
    sites: action.payload,
    loadedSitesStatus: true
  })),
  on(loadSitesFailure, state => ({
    ...state,
    loadedSitesStatus: false
  })),
  on(saveSite, state => ({
    ...state,
    isBusy: true
  })),
  on(saveSiteSuccess, (state, action) => {
    let updatesSites: Site[];
    if (state.sites.findIndex(item => item.id === action.payload.id) > -1) {
      updatesSites = state.sites.map(item => (item.id === action.payload.id ? action.payload : item));
    } else {
      updatesSites = [...state.sites, action.payload];
    }
    return {
      ...state,
      sites: updatesSites,
      isBusy: false
    };
  }),
  on(saveSiteFailure, state => ({
    ...state,
    isBusy: false
  })),
  on(deleteSite, state => ({
    ...state,
    isBusy: true
  })),
  on(deleteSiteSuccess, (state, action) => ({
    ...state,
    sites: state.sites.filter(s => s.id !== action.payload),
    isBusy: false
  })),
  on(deleteSiteFailure, state => ({
    ...state,
    isBusy: false
  }))
);

export function sitesReducer(state: SitesState | undefined, action: Action) {
  return reducer(state, action);
}
