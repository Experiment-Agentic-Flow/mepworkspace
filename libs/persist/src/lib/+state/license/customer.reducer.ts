import { CustomerAction, CustomerActionTypes } from './customer.actions';
import { AuthActionTypes, AuthActionsUnion } from '../authenticate/actions/actions';
import { CustomerState, CUSTOMER_FEATURE_KEY } from '@hcworkspace/data-models/estimate-models';

export const initialStateCust: CustomerState = {
  list: [],
  loaded: false,
  deletedUserIndex: -1,
  selectedId: null,
  customer: null,
  showCustomerSelection: false
};

export interface CustomerPartialState {
  readonly [CUSTOMER_FEATURE_KEY]: CustomerState;
}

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
        ...state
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
        loaded: false
      };
      break;
    }

    case CustomerActionTypes.CustomerLoadError: {
      state = {
        ...state
      };
      break;
    }

    case AuthActionTypes.SetToken: {
      state = initialStateCust;
      break;
    }

    case CustomerActionTypes.LoadCustomer: {
      state = {
        ...state,
        showCustomerSelection: false
      };
      break;
    }

    case CustomerActionTypes.ShowCustomerSelection: {
      state = {
        ...state,
        showCustomerSelection: true
      };
      break;
    }
  }
  return state;
}
