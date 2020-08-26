import { License, TrimbleLicense } from '@hcworkspace/meplicense';
import { LicenseAction, LicenseActionTypes } from './license.actions';
import { AuthActionTypes, AuthActionsUnion } from '../authenticate/actions/actions';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';

export const LICENSE_FEATURE_KEY = 'license';

export interface LicensePartialState {
  readonly [LICENSE_FEATURE_KEY]: LicenseState;
}

export interface LicenseState {
  single: License;
  selectedId?: string | number; // which License record has been selected
  loaded: boolean; // has the License list been loaded
  error?: any; // last none error (if any)
  license: TrimbleLicense;
  customerClaimAcquired: boolean;
  licenseValid: boolean;
  validationComplete: boolean;
  trialRequestSucceeded: boolean;
  trialExpired: boolean;
  flagsLoaded: boolean;
  flagsByGroupLoaded: boolean;
  featureData: FeatureToggleData;
}

export const initialStateLicense: LicenseState = {
  loaded: false,
  single: null,
  license: null,
  customerClaimAcquired: false,
  licenseValid: false,
  validationComplete: false,
  trialRequestSucceeded: false,
  trialExpired: false,
  flagsLoaded: false,
  flagsByGroupLoaded: false,
  featureData: null
};

export function licenseReducer(
  state: LicenseState = initialStateLicense,
  action: LicenseAction | AuthActionsUnion
): LicenseState {
  switch (action.type) {
    case LicenseActionTypes.LicenseSelected: {
      state = {
        ...state,
        loaded: true,
        selectedId: action.licenseId
      };
      break;
    }
    case LicenseActionTypes.LicenseSingleLoaded: {
      state = {
        ...state,
        single: action.payload,
        loaded: true,
        licenseValid: true
      };
      break;
    }

    case LicenseActionTypes.LicenseCheckedOut: {
      state = {
        ...state,
        license: action.payload,
        loaded: true
      };
      break;
    }

    case LicenseActionTypes.CustomerClaimAdded: {
      state = {
        ...state,
        customerClaimAcquired: true
      };
      break;
    }

    case LicenseActionTypes.ValidateLicense: {
      state = {
        ...state,
        validationComplete: false,
        licenseValid: false
      };
      break;
    }

    case LicenseActionTypes.LicenseValid: {
      state = {
        ...state,
        validationComplete: true,
        licenseValid: true
      };
      break;
    }

    case LicenseActionTypes.ValidationError: {
      state = {
        ...state,
        validationComplete: true,
        licenseValid: false
      };
      break;
    }

    case LicenseActionTypes.TrialRequestSuccess: {
      state = {
        ...state,
        trialRequestSucceeded: true,
        trialExpired: false
      };
      break;
    }

    case LicenseActionTypes.TrialRequestError: {
      state = {
        ...state,
        trialRequestSucceeded: false,
        trialExpired: true
      };
      break;
    }

    case LicenseActionTypes.NewCustomerSelection:
    case AuthActionTypes.SetToken: {
      state = { ...initialStateLicense };
      break;
    }

    case LicenseActionTypes.InitialFeatureFlagSuccess: {
      state = {
        ...state,
        flagsLoaded: true,
        featureData: action.payload
      };
      break;
    }

    case LicenseActionTypes.FeatureFlagSuccess: {
      state = {
        ...state,
        flagsByGroupLoaded: true,
        featureData: action.payload
      };
      break;
    }
  }
  return state;
}
