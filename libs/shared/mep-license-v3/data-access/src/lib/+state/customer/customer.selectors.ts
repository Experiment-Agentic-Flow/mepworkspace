import { Customer } from '@hcworkspace/shared/mep-license-v3/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CustomerState } from './customer.reducer';

// Lookup the 'Customer' feature state managed by NgRx
const getCustomerState = createFeatureSelector<CustomerState>('customer');

const getLoaded = createSelector(getCustomerState, (state: CustomerState) => state.loaded);

const getError = createSelector(getCustomerState, (state: CustomerState) => state.error);

const getAllCustomer = createSelector(getCustomerState, getLoaded, (state: CustomerState, isLoaded) => {
  return isLoaded ? state.list : [];
});

const getSelectedId = createSelector(getCustomerState, (state: CustomerState) => state.selectedId);

const getSelectedCustomer = createSelector(getAllCustomer, getSelectedId, (customer, id) => {
  const result = customer.find((it) => it['accountId'] === id);
  return result ? Object.assign({}, result) : undefined;
});

const customerSelected = createSelector(getCustomerState, (state: CustomerState) => {
  return state.selectedId != null ? true : false;
});

const getCustomer = createSelector(getCustomerState, (state: CustomerState) => state.customer);

const getCustomerCount = createSelector(getCustomerState, (state: CustomerState) => state.list.length);

const getShowCustomerSelection = createSelector(
  getCustomerState,
  (customerState: CustomerState) => customerState.showCustomerSelection
);
const getSku = createSelector(getSelectedCustomer, (currentCustomer: Customer) =>
  currentCustomer ? currentCustomer.featureOrSku : null
);

export const customerQuery = {
  getLoaded,
  getError,
  getAllCustomer,
  getSelectedId,
  getSelectedCustomer,
  customerSelected,
  getCustomer,
  getCustomerCount,
  getShowCustomerSelection,
  getSku,
};
