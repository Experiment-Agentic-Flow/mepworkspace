import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LicensePartialState, LicenseState, LICENSE_FEATURE_KEY } from './license.reducer';

// Lookup the 'License' feature state managed by NgRx
const getLicenseState = createFeatureSelector<LicensePartialState, LicenseState>(LICENSE_FEATURE_KEY);

const getLicenseLoaded = createSelector(getLicenseState, (state: LicenseState) => state.loaded);

const getLicenseError = createSelector(getLicenseState, (state: LicenseState) => state.error);

const licenseCheckedOut = createSelector(getLicenseState, (state: LicenseState) =>
  state.license != null ? true : false
);

const getLicense = createSelector(getLicenseLoaded, getLicenseState, (isLoaded, state: LicenseState) =>
  isLoaded ? state.license : null
);

const getLicenseAccountId = createSelector(getLicense, (license) => license?.accountId);

export const licenseQuery = {
  getLicenseLoaded,
  getLicenseError,
  getLicense,
  getLicenseAccountId,
  licenseCheckedOut,
};
