import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LicenseState } from './license.reducer';
import { initialFeatureData } from '@hcworkspace/data-models/estimate-models';
// Lookup the 'License' feature state managed by NgRx
const getLicenseState = createFeatureSelector<LicenseState>('license');

const getLoaded = createSelector(
  getLicenseState,
  (state: LicenseState) => state.loaded
);
const getError = createSelector(
  getLicenseState,
  (state: LicenseState) => state.error
);

const license = createSelector(
  getLoaded,
  getLicenseState,
  (isLoaded,  state: LicenseState) => isLoaded
);

const customerClaimAcquired = createSelector(
  getLicenseState,
  (state: LicenseState) => state.customerClaimAcquired
);

const licenseValid = createSelector(
  getLicenseState,
  (state: LicenseState) => state.licenseValid
);

const validationComplete = createSelector(
  getLicenseState,
  (state: LicenseState) => state.validationComplete
);

const featureFlagsAcquired = createSelector(
  getLicenseState,
  (state: LicenseState) => !state.featureData ? false : true
);

const featureFlagData = createSelector(
  getLicenseState,
  featureFlagsAcquired,
  (state: LicenseState, acquired) => {
    return acquired ? state.featureData: initialFeatureData;
  }
);

export const licenseQuery = {
  getLoaded,
  getError,
  license,
  customerClaimAcquired,
  licenseValid,
  validationComplete,
  featureFlagsAcquired,
  featureFlagData
};
