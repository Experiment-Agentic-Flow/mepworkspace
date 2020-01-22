import { CustomerAction, CustomerActionTypes } from './customer.actions';
import { AuthActionTypes, AuthActionsUnion } from '../authenticate/actions/actions';
import { CompanySettings } from '../../license/models/company-settings.model';

export const CUSTOMER_FEATURE_KEY = 'customer';

export interface Customer {
	accountId: string;
	accountName: string;
	expiration: string;
	licenseState: number;
	sku: string;
	uuid: string;
}

export type Region = 'UK' | 'US' | 'CA';
export type RegionRecord =  Record<Region, string>;

export interface CustomerState {
  list: Customer[]; // list of Customer; analogous to a sql normalized table
  selectedId?: string; // which Customer record has been selected
  loaded: boolean; // has the Customer list been loaded
  error?: any; // last none error (if any)
  deletedUserIndex: -1;
  companySettings: CompanySettings;
  customer: Customer;
  isCompanySettingsPending : boolean
}

export const initialStateCust: CustomerState = {
  list: [],
  loaded: false,
  deletedUserIndex: -1,
  selectedId: null,
  customer: null,
  companySettings: <CompanySettings> { region: null },
  isCompanySettingsPending: false
};

const initialCompanySettings = { 
  region: null,
  regionSettings: null,
  tenant: null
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
        companySettings: action.payload,
        isCompanySettingsPending: false
      };
      break;
    }

    case CustomerActionTypes.LoadCompanySettings: {
      state = {
        ...state,
        isCompanySettingsPending: true
      };
      break;
    }

    case CustomerActionTypes.CustomerLoadError: {
      state = {
        ...state,
        isCompanySettingsPending: false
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
