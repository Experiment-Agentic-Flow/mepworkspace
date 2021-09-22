import { Action, createReducer, on, State } from '@ngrx/store';
import { Customer } from '../../../../../model/src/lib/customer.model';
import { LoadCustomer, LoadCustomerFailure, LoadCustomerSuccess } from './customer.actions';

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

const customerReducer = createReducer(
  initialState,
  on(LoadCustomer, (state) => ({ ...state, loaded: false, error: null })),
  on(LoadCustomerSuccess, (state, action) => ({
    ...state,
    list: action.customers,
    loaded: true
  })),
  on(LoadCustomerFailure, (state, { error }) => ({ ...state, error }))
);

export function reducer(state: CustomerState | undefined, action: Action) {
  return customerReducer(state, action);
}
