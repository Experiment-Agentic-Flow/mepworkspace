import { CustomerAction, CustomerActionTypes } from './customer.actions';
import { AuthActionsUnion, AuthActionTypes } from '@hcworkspace/persist';
import { CustomerState } from '@hcworkspace/teklalicense';

export const initialStateCust: CustomerState = {
  list: [],
  loaded: false,
  deletedUserIndex: -1,
  selectedId: null,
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
        selectedId: action.payload.Profile_id,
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

    case CustomerActionTypes.CustomerLoadError: {
      state = {
        ...state,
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
