import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TakeoffMeasure } from '@hcworkspace/hcui/takeoff/core/model';
import { get } from 'jquery';
import { VERSION_DRAWINGS_FEATURE_KEY, VersionDrawingsState } from './version-drawings.reducer';

const getVersionDrawingsState = createFeatureSelector<VersionDrawingsState>(VERSION_DRAWINGS_FEATURE_KEY);

export const getRequestsInProgress = createSelector(
  getVersionDrawingsState, 
  (state: VersionDrawingsState) => state.requestsInProgress
);

export const getNewRequests = createSelector(
  getVersionDrawingsState, 
  (state: VersionDrawingsState) => state.newRequests
);