import { Action, createReducer, on } from '@ngrx/store';

import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';

import * as LicenseActions from './license.actions';

export const LICENSE_FEATURE_KEY = 'license-v3';

export interface LicensePartialState {
  readonly [LICENSE_FEATURE_KEY]: LicenseState;
}

export interface LicenseState {
  loaded: boolean; // has the License list been loaded
  error?: any; // last none error (if any)
  license: TrimbleLicense;
  licenseId: string;
  flagsLoaded: boolean;
  flagsByGroupLoaded: boolean;
  featureFlagsData: FeatureToggleData;
  flagEMS4: boolean;
}

export const initialState: LicenseState = {
  loaded: false,
  license: null,
  licenseId: '',
  flagsLoaded: false,
  flagsByGroupLoaded: false,
  featureFlagsData: null,
  flagEMS4: false
};

const licenseReducer = createReducer(
  initialState,
  on(LicenseActions.loadLicense, (state) => ({ ...state, loaded: false, error: null })),
  on(LicenseActions.loadLicenseSuccess, (state, { license }) => ({ ...state, license: license, loaded: true })),
  on(LicenseActions.loadLicenseFailure, (state, { error }) => ({ ...state, error })),
  on(LicenseActions.licenseSelected, (state, { licenseId }) => ({ ...state, licenseId: licenseId, loaded: true })),
  on(LicenseActions.newCustomerSelection, (state) => ({ ...state, loaded: false, license: null })),
  on(LicenseActions.clearLicenseState, (state) => ({ ...state, loaded: false, license: null })),
  // on(LicenseActions.loadInitialFeatureFlagsSuccess, (state, action) => ({
  //   ...state,
  //   flagsLoaded: true,
  //   featureFlagsData: { ...action.flags },
  // })),
  // on(LicenseActions.loadFeatureFlagsByGroupSuccess, (state, action) => ({
  //   ...state,
  //   flagsByGroupLoaded: true,
  //   featureFlagsData: { ...action.flags },
  // })),
  on(LicenseActions.renewLicense, (state) => ({ ...state, loaded: false, license: null })),
  on(LicenseActions.renewLicenseSuccess, (state, { license }) => ({ ...state, loaded: true, license: license })),
  on(LicenseActions.deleteLicenseSuccess, (state) => ({ ...state, loaded: false, license: null })),
  on(LicenseActions.checkFlagAvailabilitySuccess, (state, action) => ({
    ...state,
    flagEMS4: action.isAvailable,
  })),
);

export function reducer(state: LicenseState | undefined, action: Action) {
  return licenseReducer(state, action);
}
