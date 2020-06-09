import { CustomerAction, CustomerActionTypes } from './customer.actions';
import { AuthActionsUnion, AuthActionTypes } from '@hcworkspace/persist';
import { CustomerState } from '@hcworkspace/teklalicense';

export const initialStateCust: CustomerState = {
  list: [],
  loaded: false,
  deletedUserIndex: -1,
  customerId: null,
  customer: null
};

export function customerReducer(
  state: CustomerState = initialStateCust,
  action: CustomerAction | AuthActionsUnion
): CustomerState {
  switch (action.type) {
    case CustomerActionTypes.CustomerLoaded: {
      let customer = action.payload;
      state = {
        ...state,
        customer: customer,
        loaded: true
      };
      break;
    }

    case CustomerActionTypes.AddCustomerClaim: {
      state = {
        ...state,
        loaded: true,
        customerId: action.payload.person_id,
        customer: action.payload
      };
      break;
    }

    case CustomerActionTypes.CustomerLoadError: {
      state = {
        ...state,
        loaded: true,
        customer: undefined,
        error: action.payload.error,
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
