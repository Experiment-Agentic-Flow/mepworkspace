import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CustomerState } from '@hcworkspace/ecui/meplicense';

// Lookup the 'Customer' feature state managed by NgRx
const getCustomerState = createFeatureSelector<CustomerState>('customer');

const getLoaded = createSelector(
  getCustomerState,
  (state: CustomerState) => state.loaded
);
const getError = createSelector(
  getCustomerState,
  (state: CustomerState) => state.errorStatus
);

const getCustomer = createSelector(
  getCustomerState,
  (state: CustomerState) => state.customer
);

export const customerQuery = {
  getLoaded,
  getError,
  getCustomer
};
