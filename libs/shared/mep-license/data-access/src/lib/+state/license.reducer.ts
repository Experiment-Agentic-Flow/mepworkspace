import { LicenseAction, LicenseActionTypes } from './license.actions';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { TrimbleLicense } from '../models/trimble-license.model';

export const LICENSE_FEATURE_KEY = 'license';

export interface LicensePartialState {
  readonly [LICENSE_FEATURE_KEY]: LicenseState;
}

export interface LicenseState {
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
  hasNewApplicationNavigation: boolean;
}

export const initialStateLicense: LicenseState = {
  loaded: false,
  license: null,
  customerClaimAcquired: false,
  licenseValid: false,
  validationComplete: false,
  trialRequestSucceeded: false,
  trialExpired: false,
  flagsLoaded: false,
  flagsByGroupLoaded: false,
  featureData: null,
  hasNewApplicationNavigation: false
};

export function licenseReducer(
  state: LicenseState = initialStateLicense,
  action: LicenseAction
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
    case LicenseActionTypes.ClearLicenseState: {

      const initialLicense = { ...initialStateLicense }
      initialLicense.hasNewApplicationNavigation = state.hasNewApplicationNavigation
      state = { ...initialLicense };
      break;
    }

    case LicenseActionTypes.InitialFeatureFlagSuccess: {
      state = {
        ...state,
        flagsLoaded: true,
        featureData: { ...action.payload },
        hasNewApplicationNavigation: action.payload.TruEst_NewApplicationNavigation
      };
      break;
    }

    case LicenseActionTypes.FeatureFlagsByGroupSuccess: {
      state = {
        ...state,
        flagsByGroupLoaded: true,
        featureData: { ...action.payload },
      };
      break;
    }
  }
  return state;
}
