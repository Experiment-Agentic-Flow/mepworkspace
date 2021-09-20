import { createReducer, on, Action } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';

import * as CustomerActions from './customer.actions';
import { Customer } from './customer.model';

export const CUSTOMER_FEATURE_KEY = 'customer';

export interface State extends EntityState<Customer> {
  selectedId?: string | number; // which Customer record has been selected
  loaded: boolean; // has the Customer list been loaded
  error?: string | null; // last known error (if any)
}

export interface CustomerPartialState {
  readonly [CUSTOMER_FEATURE_KEY]: State;
}

export const customerAdapter: EntityAdapter<Customer> = createEntityAdapter<Customer>();

export const initialState: State = customerAdapter.getInitialState({
  // set initial required properties
  loaded: false,
});

const customerReducer = createReducer(
  initialState,
  on(CustomerActions.LoadCustomer, (state) => ({ ...state, loaded: false, error: null })),
  // on(CustomerActions.loadCustomerSuccess, (state, { customer }) =>
  //   customerAdapter.setAll({ customer }, { ...state, loaded: true })
  // ),
  on(CustomerActions.loadCustomerFailure, (state, { error }) => ({ ...state, error }))
);

export function reducer(state: State | undefined, action: Action) {
  return customerReducer(state, action);
}
