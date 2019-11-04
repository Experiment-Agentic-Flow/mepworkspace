import { LicenseAction, LicenseActionTypes } from './license.actions';
import { AuthActionTypes, AuthActionsUnion } from '../authenticate/actions/actions';
import { FeatureToggleData } from '../../license/models/featureToggle-model';


export const LICENSE_FEATURE_KEY = 'license';


export interface License {
  licenseId: string;
  userId: string;
  email: string;
  customerId: string;
  sku: string;
}

export interface TrimbleLicense {
  id:         string;
  productSku: string;
  features:   string[];
  accountId:  string;
  uuid:       string;
  expires:    Date;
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
  featureData: new FeatureToggleData()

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
        loaded: true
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

function compareArrays(first, second){
  return first.every((e)=> second.includes(e)) && second.every((e)=> first.includes(e));
}
