import { License } from '@hcworkspace/teklalicense';
import { LicenseAction, LicenseActionTypes } from './license.actions';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { AuthActionsUnion, AuthActionTypes } from '@hcworkspace/persist';


export const LICENSE_FEATURE_KEY = 'license';

export interface LicenseState {
  selectedId?: string | number; // which License record has been selected
  loaded: boolean; // has the License list been loaded
  error?: any; // last none error (if any)
  customerClaimAcquired: boolean;
  licenseActive: boolean;
  activationComplete: boolean;
  flagsLoaded: boolean;
  featureData: FeatureToggleData;
}

export const initialStateLicense: LicenseState = {
  loaded: false,
  customerClaimAcquired: false,
  licenseActive: false,
  activationComplete: false,
  flagsLoaded: false,
  featureData: null
};

export function licenseReducer(
  state: LicenseState = initialStateLicense,
  action: LicenseAction | AuthActionsUnion
): LicenseState {
  switch (action.type) {
    case LicenseActionTypes.CustomerClaimAdded: {
      state = {
        ...state,
        customerClaimAcquired: true
      };
      break;
    }

    case LicenseActionTypes.ActivateLicense: {
      state = {
        ...state,
        activationComplete: false,
        licenseActive: false
      };
      break;
    }

    case LicenseActionTypes.LicenseActive: {
      state = {
        ...state,
        activationComplete: true,
        licenseActive: true
      };
      break;
    }

    case LicenseActionTypes.ActivationError: {
      state = {
        ...state,
        activationComplete: true,
        licenseActive: false
      };
      break;
    }

    case AuthActionTypes.SetToken: {
      state = initialStateLicense;
      break;
    }

    case LicenseActionTypes.FeatureFlagSuccess: {
      let identical = false;

      if (state.featureData) {
        identical = JSON.stringify(state.featureData) === JSON.stringify(action.payload);
      }

      if (!identical) {
        state = {
          ...state,
          flagsLoaded: true,
          featureData: action.payload
        }
      }
      break;
    }
  }
  return state;
}
