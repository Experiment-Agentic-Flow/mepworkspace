import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LicenseState } from './license.reducer';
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

const licenseActive = createSelector(
  getLicenseState,
  (state: LicenseState) => state.licenseActive
);

const activationComplete = createSelector(
  getLicenseState,
  (state: LicenseState) => state.activationComplete
);

export const licenseQuery = {
  getLoaded,
  getError,
  license,
  customerClaimAcquired,
  licenseActive,
  activationComplete
};
