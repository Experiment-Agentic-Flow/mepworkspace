import { CustomerAction, CustomerActionTypes } from './customer.actions';


export const CUSTOMER_FEATURE_KEY = 'customer';

export interface Customer {
	accountId: string;
	accountName: string;
	expiration: string;
	licenseState: number;
	sku: string;
	uuid: string;
}

export interface CustomerState {
  list: Customer[]; // list of Customer; analogous to a sql normalized table 
  selectedId?: string; // which Customer record has been selected
  loaded: boolean; // has the Customer list been loaded
  error?: any; // last none error (if any)
  deletedUserIndex: -1;
  customer: Customer;
}

export const initialStateCust: CustomerState = {
  list: [],
  loaded: false,
  deletedUserIndex: -1,
  selectedId: null,
  customer: null
};

export function customerReducer(
  state: CustomerState = initialStateCust,
  action: CustomerAction
): CustomerState {
  switch (action.type) {
    case CustomerActionTypes.CustomerLoaded: {
      state = {
        ...state,
        list: action.payload,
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

    // case CustomerActionTypes.CustomerClaimAdded: {
    //   state = {
    //     ...state,
    //     // jwtHasCustomerClaim: true,
    //   };
    //   break;
    // }

    case CustomerActionTypes.RemoveCustomerClaim: {
      state = {
        ...state,
        loaded: false,
      };
      break;
    }

    
  }
  return state;
}
