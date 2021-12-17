import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LicensePartialState, LicenseState, LICENSE_FEATURE_KEY } from './license.reducer';



// Lookup the 'License' feature state managed by NgRx
const getLicenseState = createFeatureSelector<LicensePartialState, LicenseState>(LICENSE_FEATURE_KEY);

const getLicenseLoaded = createSelector(getLicenseState, (state: LicenseState) => state.loaded);

const getLicenseError = createSelector(getLicenseState, (state: LicenseState) => state.error);
const licenseCheckedOut = createSelector(getLicenseState, (state: LicenseState) =>
  state.license != null ? true : false
);

const getLoaded = createSelector(getLicenseState, (state: LicenseState) => state.loaded);

const getLicense = createSelector(getLoaded, getLicenseState, (isLoaded, state: LicenseState) =>
  isLoaded ? state.license : null
);

const getFlagsLoaded = createSelector(getLicenseState, (state: LicenseState) => state.flagsLoaded);

const getFlagsByGroupLoaded = createSelector(getLicenseState, (state: LicenseState) => state.flagsLoaded);

const getFlagsData = createSelector(
  getFlagsLoaded,
  getFlagsByGroupLoaded,
  getLicenseState,
  (flagsLoaded, flagsByGroupLoaded, state: LicenseState) => {
    return flagsLoaded || flagsByGroupLoaded ? state.featureFlagsData : FeatureFlagsData.initialFeatureData;
  }
);

export const licenseQuery = {
  getLicenseLoaded,
  getLicenseError,
  getLoaded,
  getLicense,
  getFlagsLoaded,
  getFlagsByGroupLoaded,
  getFlagsData,
  licenseCheckedOut,
};
