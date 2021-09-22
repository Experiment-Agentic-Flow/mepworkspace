import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LICENSE_FEATURE_KEY, LicenseState, LicensePartialState } from './license.reducer';

// Lookup the 'License' feature state managed by NgRx
export const getLicenseState = createFeatureSelector<LicensePartialState, LicenseState>(LICENSE_FEATURE_KEY);

export const getLicenseLoaded = createSelector(getLicenseState, (state: LicenseState) => state.loaded);

export const getLicenseError = createSelector(getLicenseState, (state: LicenseState) => state.error);
