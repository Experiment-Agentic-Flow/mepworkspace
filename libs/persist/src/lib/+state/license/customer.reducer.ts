import { CustomerAction, CustomerActionTypes } from './customer.actions';
import { AuthActionTypes, AuthActionsUnion } from '../authenticate/actions/actions';
import { CustomerState, CompanySettings } from '@hcworkspace/data-models/estimate-models';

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
      let settings = state.companySettings;
      if(action.payload.accountId !== state.selectedId){
        //reset companySettings only when customer is changed
        settings = <CompanySettings> { region: null };
      }
      state = {
        ...state,
       loaded: true,
       selectedId: action.payload.accountId,
       customer: action.payload,
       companySettings: settings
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

    case AuthActionTypes.SetToken: {
      state = initialStateCust;
      break;
    }

  }
  return state;
}
