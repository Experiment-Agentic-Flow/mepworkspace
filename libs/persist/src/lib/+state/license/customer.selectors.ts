import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CustomerState, CompanySettings, Customer } from '@hcworkspace/data-models/estimate-models';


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
const getSelectedId = createSelector(
  getCustomerState,
  (state: CustomerState) => state.selectedId
);
const getSelectedCustomer = createSelector(
  getAllCustomer,
  getSelectedId,
  (customer, id) => {
    const result = customer.find(it => it['accountId'] === id);
    return result ? Object.assign({}, result) : undefined;
  }
);

const getCustomerCount = createSelector(
  getCustomerState,
  (state: CustomerState) => state.list.length
);

const getSingleCustomer = createSelector(
  getCustomerState,
  (state: CustomerState) => {
    return state.list[0];
  }
);

const customerSelected = createSelector(
  getCustomerState,
  (state: CustomerState) => {
    return state.selectedId != null ? true : false;
  }
);

const selectedOrSingle = createSelector(
  getCustomerState,
  getLoaded,
  getCustomerCount,
  (state: CustomerState, isLoaded, customerCount) => {
    if (isLoaded && (customerCount === 1 || state.selectedId ) ) {
      return true;
    }
    else {
      return false;
    }
  }
);

const getCustomer = createSelector(
  getCustomerState,
  (state: CustomerState) => state.customer
);

const getCompanySettings = createSelector(
  customerSelected,
  getCustomerState,
  (isCustomerSelected: boolean, state: CustomerState) => isCustomerSelected ? state.companySettings : null
);

const getCompanySettingsPending = createSelector(
  getCustomerState,
  (state: CustomerState) => state.isCompanySettingsPending
);

const getRegion = createSelector(
  getCompanySettings,
  (companySettings: CompanySettings) => companySettings ? companySettings.region : null
);

const getSku = createSelector(
  getSelectedCustomer,
  (currentCustomer: Customer) => currentCustomer ? currentCustomer.sku : null
);

export const customerQuery = {
  getLoaded,
  getError,
  getAllCustomer,
  getSelectedCustomer,
  getCustomerCount,
  getSingleCustomer,
  customerSelected,
  selectedOrSingle,
  getCustomer,
  getCompanySettings,
  getCompanySettingsPending,
  getRegion,
  getSku
};
