import { Action, createReducer, on } from '@ngrx/store';
import { Site } from '../models/site';
import { loadSitesSuccess, loadSitesFailure } from './sites.actions';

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
  }))
);

export function sitesReducer(state: SitesState | undefined, action: Action) {
  return reducer(state, action);
}