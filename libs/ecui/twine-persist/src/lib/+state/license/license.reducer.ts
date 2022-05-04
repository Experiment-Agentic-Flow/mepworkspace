import { AuthActionsUnion, AuthActionTypes } from '../authenticate/actions/actions';
import { LicenseAction, LicenseActionTypes } from './license.actions';

export const LICENSE_FEATURE_KEY = 'license';

export interface LicenseState {
  selectedId?: string | number; // which License record has been selected
  loaded: boolean; // has the License list been loaded
  error?: any; // last none error (if any)
  customerClaimAcquired: boolean;
  licenseActive: boolean;
  activationComplete: boolean;
}

export const initialStateLicense: LicenseState = {
  loaded: false,
  customerClaimAcquired: false,
  licenseActive: false,
  activationComplete: false,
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

    case LicenseActionTypes.LicenseActivated: {
      state = {
        ...state,
        activationComplete: true,
        licenseActive: true
      };
      break;
    }

    case LicenseActionTypes.ActivateLicenseError: {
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
  }
  return state;
}
