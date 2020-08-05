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

const getAllLicense = createSelector(
  getLicenseState,
  getLoaded,
  (state: LicenseState, isLoaded) => {
    return isLoaded ? state.single : null;
  }
);
const getSelectedId = createSelector(
  getLicenseState,
  (state: LicenseState) => state.selectedId
);
const getSelectedLicense = createSelector(
  getAllLicense,
  getSelectedId,
  (singlelicense, id) => {
    const result = singlelicense;//.find(it => it['id'] === id);
    return result ? Object.assign({}, result) : undefined;
  }
);

const licenseSelected = createSelector(
  getLicenseState,
  (state: LicenseState) => {
    return state.selectedId != null ? true : false;
  }
);

const license = createSelector(
  getLoaded,
  getLicenseState,
  (isLoaded,  state: LicenseState) => isLoaded ? state.license : null
);

const licenseCheckedOut = createSelector(
  getLicenseState,
  (state: LicenseState) => state.license != null ? true : false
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

const trialRequestSucceeded = createSelector(
  getLicenseState,
  (state: LicenseState) => state.trialRequestSucceeded
);


const trialExpired = createSelector(
  getLicenseState,
  (state: LicenseState) => state.trialExpired
);

//we should removbe this
const featureFlagsAcquired = createSelector(
  getLicenseState,
  (state: LicenseState) => !state.featureData ? false : true
);

const getFlagsLoaded = createSelector(
  getLicenseState,
  (state: LicenseState) => state.flagsLoaded
);

const getFlagsByGroupLoaded = createSelector(
  getLicenseState,
  (state: LicenseState) => state.flagsByGroupLoaded
);

const featureFlagData = createSelector(
  getFlagsLoaded,
  getFlagsByGroupLoaded,
  getLicenseState,
  (flagsLoaded, flagsByGroupLoaded, state: LicenseState) => {
    return  (flagsLoaded || flagsByGroupLoaded) ? state.featureData: initialFeatureData;
  }
);

export const licenseQuery = {
  getLoaded,
  getFlagsLoaded,
  getError,
  getAllLicense,
  getSelectedLicense,
  licenseSelected,
  license,
  licenseCheckedOut,
  customerClaimAcquired,
  licenseValid,
  validationComplete,
  trialRequestSucceeded,
  trialExpired,
  featureFlagData,
  getFlagsByGroupLoaded,
  featureFlagsAcquired
};
