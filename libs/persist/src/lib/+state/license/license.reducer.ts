import { License } from './license.reducer';
import { LicenseAction, LicenseActionTypes } from './license.actions';

/**
 * Interface for the 'License' data used in
 *  - LicenseState, and
 *  - licenseReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface License {
  licenseId: string;
  userId: string;
  email: string;
  customerId: string;
  sku: string;
}

export interface LicenseState {
  //list: License[]; // list of License; analogous to a sql normalized table
  single: License;
  selectedId?: string | number; // which License record has been selected
  loaded: boolean; // has the License list been loaded
  error?: any; // last none error (if any)
}

export const initialStateLicense: LicenseState = {
 //list: [],
  loaded: false,
  single: null
};

export function licenseReducer(
  state: LicenseState = initialStateLicense,
  action: LicenseAction
): LicenseState {
  switch (action.type) {
    // case LicenseActionTypes.LicenseLoaded: {
    //   state = {
    //     ...state,
    //     list: action.payload,
    //     loaded: true
    //   };
    //   break;
    // }
    case LicenseActionTypes.LicenseSelected: {
      console.log('license selected');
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
  }
  return state;
}
