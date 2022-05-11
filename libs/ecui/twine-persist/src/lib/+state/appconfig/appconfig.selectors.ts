import { createFeatureSelector, createSelector } from '@ngrx/store';
import { APPCONFIG_FEATURE_KEY, AppconfigState } from './appconfig.reducer';

// Lookup the 'Appconfig' feature state managed by NgRx
const getAppconfigState = createFeatureSelector<AppconfigState>(APPCONFIG_FEATURE_KEY);

const getIsExpand = createSelector(
  getAppconfigState,
  (state: AppconfigState) => state.isExpand
)

export const appconfigQuery = {
  
  getIsExpand
};
