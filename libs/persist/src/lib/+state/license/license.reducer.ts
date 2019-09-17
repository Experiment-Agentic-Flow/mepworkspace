import { License } from './license.reducer';
import { LicenseAction, LicenseActionTypes } from './license.actions';
import { AuthActionTypes, AuthActionsUnion } from '../authenticate/actions/actions';

export interface IFeatureToggle {
  PriceSummary: boolean;
  IndirectLabor: boolean;
  BreakdownFactor: boolean;
  TruEst_UKLicense:boolean;
  TruEst_Drawings_PhysicalDrawingList: boolean;
  TruEst_MCAA_Labor: boolean;

}

export const LICENSE_FEATURE_KEY = 'license';

export class FeatureToggleData implements IFeatureToggle {
  PriceSummary: boolean;  
  IndirectLabor: boolean;
  BreakdownFactor: boolean;
  TruestEventLog: boolean;
  TruEst_UKLicense: boolean;
  TruEst_Drawings_PhysicalDrawingList: boolean;
  TruEst_MCAA_Labor: boolean;
}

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
  featureFlags: string[];
  flagsLoaded: boolean;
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
  featureFlags: null,
  flagsLoaded: false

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
      state = {
        ...state,
        featureFlags: action.payload,
        flagsLoaded: true
      };
      break;
    }


  }
  return state;
}
