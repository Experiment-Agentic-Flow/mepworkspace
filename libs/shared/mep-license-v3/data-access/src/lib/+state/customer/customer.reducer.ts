import { Action, createReducer, on, State } from '@ngrx/store';
import { Customer } from '@hcworkspace/shared/mep-license-v3/model';
import {
  LoadCustomer,
  LoadCustomerFailure,
  LoadCustomerSuccess,
  CustomerSelected,
  ClearCustomerState,
  ShowCustomerSelection,
} from './customer.actions';

export const CUSTOMER_FEATURE_KEY = 'customer';

export interface CustomerState {
  list: Customer[]; // list of Customer; analogous to a sql normalized table
  selectedId?: string; // which Customer record has been selected
  loaded: boolean; // has the Customer list been loaded
  error?: any; // last none error (if any)
  showCustomerSelection: boolean;
  customer: Customer;
}

export const initialCustomerState: CustomerState = {
  list: [],
  loaded: false,
  selectedId: null,
  showCustomerSelection: false,
  customer: null,
};

export interface CustomerPartialState {
  readonly [CUSTOMER_FEATURE_KEY]: CustomerState;
}

const reducer = createReducer(
  initialCustomerState,
  on(LoadCustomer, (state) => ({ ...state, loaded: false, error: null, showCustomerSelection: false })),
  on(LoadCustomerSuccess, (state, action) => ({
    ...state,
    list: action.customers || [],
    loaded: true,
  })),
  on(LoadCustomerFailure, (state, { error }) => ({ ...state, error })),
  on(CustomerSelected, (state, action) => ({
    ...state,
    loaded: true,
    selectedId: action.customer.accountId,
    customer: action.customer,
  })),
  on(ClearCustomerState, () => ({
    ...initialCustomerState,
  })),
  on(ShowCustomerSelection, (state, action) => ({
    ...state,
    showCustomerSelection: true,
  }))
);

export function customerReducer(state: CustomerState | undefined, action: Action) {
  return reducer(state, action);
}
