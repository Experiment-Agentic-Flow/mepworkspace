import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { CustomerAction, CustomerActionTypes } from './customer.actions';

export const CUSTOMER_FEATURE_KEY = 'customer';

export interface CustomerState {
  list: Customer[]; // list of Customer; analogous to a sql normalized table
  selectedId?: string; // which Customer record has been selected
  loaded: boolean; // has the Customer list been loaded
  error?: any; // last none error (if any)
  deletedUserIndex: -1;
  customer: Customer;
  showCustomerSelection: boolean;
}

export const initialState: CustomerState = {
  list: [],
  loaded: false,
  deletedUserIndex: -1,
  selectedId: null,
  customer: null,
  showCustomerSelection: false,
};

export interface CustomerPartialState {
  readonly [CUSTOMER_FEATURE_KEY]: CustomerState;
}

export function customerReducer(state: CustomerState = initialState, action: CustomerAction): CustomerState {
  switch (action.type) {
    case CustomerActionTypes.CustomerLoaded: {
      let customerList = action.payload;
      if (!customerList) {
        customerList = [];
      }
      state = {
        ...state,
        list: customerList,
        loaded: true,
      };
      break;
    }

    case CustomerActionTypes.CustomerSelected: {
      state = {
        ...state,
        loaded: true,
        selectedId: action.payload.accountId,
        customer: action.payload,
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

    case CustomerActionTypes.CustomerLoadError: {
      state = {
        ...state,
        loaded: false,
      };
      break;
    }

    case CustomerActionTypes.LoadCustomer: {
      state = {
        ...state,
        showCustomerSelection: false,
      };
      break;
    }

    case CustomerActionTypes.ShowCustomerSelection: {
      state = {
        ...state,
        showCustomerSelection: true,
      };
      break;
    }

    case CustomerActionTypes.ClearCustomerState: {
      state = {
        ...initialState,
      };
      break;
    }
  }
  return state;
}
