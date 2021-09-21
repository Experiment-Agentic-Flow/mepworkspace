import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CustomerState } from './customer.reducer';

// Lookup the 'Customer' feature state managed by NgRx
const getCustomerState = createFeatureSelector<CustomerState>('customer');

const getLoaded = createSelector(
  getCustomerState,
  (state: CustomerState) => state.loaded
);
const getError = createSelector(
  getCustomerState,
  (state: CustomerState) => state.error
);

const getAllCustomer = createSelector(
  getCustomerState,
  getLoaded,
  (state: CustomerState, isLoaded) => {
    return isLoaded ? state.list : [];
  }
);

export const customerQuery = {
  getLoaded,
  getError,
  getAllCustomer,
};
