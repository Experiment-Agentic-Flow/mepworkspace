import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LicenseState, FeatureToggleData } from './license.reducer';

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

const featureFlagsAcquired = createSelector(
  getLicenseState,
  (state: LicenseState) => state.flagsLoaded
);

const featureFlagData = createSelector(
  getLicenseState,
  featureFlagsAcquired,
  (state: LicenseState, acquired) => {
    const data = new FeatureToggleData();
    if (acquired) {
      state.featureFlags.forEach(function(item) {
        data[item] = true;
      })
    }
    return data;
  }
)

const selectFlag = (flagKey: string) => createSelector(
  getLicenseState,
  featureFlagsAcquired,
  (state: LicenseState, acquired) => {
    let flag = false;
    if(acquired) {
      state.featureFlags.forEach(function(item){
        if(item === flagKey){
          flag = true;
        }
      })
    }
    return flag;
  }
)

const featureFlag = createSelector(
  getLicenseState,
  featureFlagsAcquired,
  (state: LicenseState, acquired) => {
    let isAvailable =false;
    if(acquired){
      isAvailable = state.flagAvailable;
    }
    return isAvailable;
  }
)

export const licenseQuery = {
  getLoaded,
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
  featureFlagsAcquired,
  featureFlagData,
  selectFlag,
  featureFlag,
};
