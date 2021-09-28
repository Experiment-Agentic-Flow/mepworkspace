import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LICENSE_FEATURE_KEY, LicenseState, LicensePartialState } from './license.reducer';

// Lookup the 'License' feature state managed by NgRx
const getLicenseState = createFeatureSelector<LicensePartialState, LicenseState>(LICENSE_FEATURE_KEY);

const getLicenseLoaded = createSelector(getLicenseState, (state: LicenseState) => state.loaded);

const getLicenseError = createSelector(getLicenseState, (state: LicenseState) => state.error);

export const licenseQuery = {
  getLicenseLoaded,
  getLicenseError
}
