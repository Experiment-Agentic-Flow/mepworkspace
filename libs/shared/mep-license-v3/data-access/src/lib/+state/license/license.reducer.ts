import { Action, createReducer, on } from '@ngrx/store';
import { TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';

import * as LicenseActions from './license.actions';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';

export const LICENSE_FEATURE_KEY = 'license';

export interface LicensePartialState {
  readonly [LICENSE_FEATURE_KEY]: LicenseState;
}

export interface LicenseState {
  loaded: boolean; // has the License list been loaded
  error?: any; // last none error (if any)
  license: TrimbleLicense;
  licenseId: string;
  customerClaimAcquired: boolean;
  flagsLoaded: boolean;
  flagsByGroupLoaded: boolean;
  featureData: FeatureToggleData;
}

export const initialState: LicenseState = {
  loaded: false,
  license: null,
  licenseId: '',
  customerClaimAcquired:false,
  flagsLoaded:false,
  flagsByGroupLoaded :false,
  featureData :null
};

const licenseReducer = createReducer(
  initialState,
  on(LicenseActions.CheckoutLicense, (state) => ({ ...state, loaded: false, error: null })),
  on(LicenseActions.CheckoutLicenseSuccess, (state, { license }) => ({ ...state, license: license, loaded: true })),
  on(LicenseActions.CheckoutLicenseFailure, (state, { error }) => ({ ...state, error })),
  on(LicenseActions.LicenseSelected, (state, { licenseId }) => ({ ...state, licenseId: licenseId, loaded: true })),
  on(LicenseActions.NewCustomerSelection, (state) => ({ ...state, loaded: false, license: null })),
  on(LicenseActions.ClearLicenseState, (state) => ({ ...state, loaded: false, license: null })),
  on(LicenseActions.CustomerClaimAdded, (state, { payload }) => ({ ...state, customerClaimAcquired: true })),
  on(LicenseActions.InitialFeatureFlagSuccess, (state, { payload }) => ({ ...state, featureData: payload, flagsLoaded: true }))
);


// case LicenseActionTypes.InitialFeatureFlagSuccess: {
//   state = {
//     ...state,
//     flagsLoaded: true,
//     featureData: { ...action.payload },
//     hasNewApplicationNavigation: action.payload.TruEst_NewApplicationNavigation
//   };
//   break;
// }

export function reducer(state: LicenseState | undefined, action: Action) {
  return licenseReducer(state, action);
}
