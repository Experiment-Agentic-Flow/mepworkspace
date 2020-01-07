import { CustomerAction, CustomerActionTypes } from './customer.actions';
import { AuthActionTypes, AuthActionsUnion } from '../authenticate/actions/actions';

export const CUSTOMER_FEATURE_KEY = 'customer';

export interface Customer {
	accountId: string;
	accountName: string;
	expiration: string;
	licenseState: number;
	sku: string;
	uuid: string;
}

type region = 'UK' | 'US' | 'CA';
export type RegionRecord =  Record<region, string>;
export enum Region {
  US = 'United States',
  UK = 'United Kingdom',
  CA = 'Canada'
}

export interface CustomerState {
  list: Customer[]; // list of Customer; analogous to a sql normalized table
  selectedId?: string; // which Customer record has been selected
  loaded: boolean; // has the Customer list been loaded
  error?: any; // last none error (if any)
  deletedUserIndex: -1;
  region: string;
  customer: Customer;
  isCustomerSettingsPending : boolean
}

export const initialStateCust: CustomerState = {
  list: [],
  loaded: false,
  deletedUserIndex: -1,
  selectedId: null,
  customer: null,
  region: null,
  isCustomerSettingsPending: false
};

export function customerReducer(
  state: CustomerState = initialStateCust,
  action: CustomerAction | AuthActionsUnion
): CustomerState {
  switch (action.type) {
    case CustomerActionTypes.CustomerLoaded: {
      let customerList = action.payload;
      if (!customerList) {
        customerList = [];
      }
      state = {
        ...state,
        list: customerList,
        loaded: true
      };
      break;
    }
    case CustomerActionTypes.SelectCurrentCustomer: {
      state = {
        ...state,
      };
      break;
    }

    case CustomerActionTypes.CustomerSelected: {
      state = {
        ...state,
       loaded: true,
       selectedId: action.payload.accountId,
       customer: action.payload
      };
      break;
    }

    case CustomerActionTypes.RemoveCustomerClaim: {
      state = {
        ...state,
        loaded: false,
      };
      break;
    }

    case CustomerActionTypes.CompanySettingsLoaded: {
      state = {
        ...state,
        region: action.payload.region,
        isCustomerSettingsPending: false
      };
      break;
    }

    case CustomerActionTypes.LoadCompanySettings: {
      state = {
        ...state,
        isCustomerSettingsPending: true
      };
      break;
    }
    
    case CustomerActionTypes.CustomerLoadError: {
      state = {
        ...state,
        isCustomerSettingsPending: false
      };
      break;
    }

    case AuthActionTypes.SetToken: {
      state = initialStateCust;
      break;
    }



  }
  return state;
}
