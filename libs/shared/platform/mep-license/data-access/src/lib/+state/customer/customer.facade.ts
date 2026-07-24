import { Injectable } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { Customer, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { Store } from '@ngrx/store';
import * as LicenseActions from './../license/license.actions';
import * as CustomerActions from './customer.actions';
import * as fromCustomer from './customer.reducer';
import { customerQuery } from './customer.selectors';

@Injectable()
export class CustomerFacade {
  loaded$ = this.store.select(customerQuery.getLoaded);
  allCustomer$ = this.store.select(customerQuery.getAllCustomer);
  customerCount$ = this.store.select(customerQuery.getCustomerCount);
  customerSelected = this.store.selectSignal(customerQuery.customerSelected);
  customerSelected$ = toObservable(this.customerSelected);
  customer$ = this.store.select(customerQuery.getCustomer);
  showCustomerSelection$ = this.store.select(customerQuery.getShowCustomerSelection);
  sku$ = this.store.select(customerQuery.getSku);
  selectedCustomerId$ = this.store.select(customerQuery.getSelectedId);

  constructor(private store: Store<fromCustomer.CustomerPartialState>) {}

  loadCustomers() {
    this.store.dispatch(CustomerActions.LoadCustomers());
  }

  loadCustomersToSelect() {
    this.store.dispatch(CustomerActions.LoadCustomersToSelect());
  }

  selectCustomer(customerId: string, licenseType: LicenseType) {
    this.store.dispatch(LicenseActions.loadLicense({ customerId: customerId, licenseType }));
  }

  setCustomer(customer: Customer) {
    this.store.dispatch(CustomerActions.SetCustomer({ customer }));
  }
}
