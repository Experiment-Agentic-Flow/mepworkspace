import { Injectable } from '@angular/core';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { Store } from '@ngrx/store';
import { CustomerSelected, CustomerSelectedError, LoadCustomer, SelectCurrentCustomer } from './customer.actions';
import { CustomerPartialState } from './customer.reducer';
import { customerQuery } from './customer.selectors';

@Injectable({
  providedIn: 'root',
})
export class CustomerFacade {
  loaded$ = this.store.select(customerQuery.getLoaded);
  allCustomer$ = this.store.select(customerQuery.getAllCustomer);
  selectedCustomer$ = this.store.select(customerQuery.getSelectedCustomer);
  customerCount$ = this.store.select(customerQuery.getCustomerCount);
  customerSelected$ = this.store.select(customerQuery.customerSelected);
  customer$ = this.store.select(customerQuery.getCustomer);
  sku$ = this.store.select(customerQuery.getSku);
  showCustomerSelection$ = this.store.select(customerQuery.getShowCustomerSelection);
  selectedCustomerId$ = this.store.select(customerQuery.getSelectedId);

  constructor(private store: Store<CustomerPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadCustomer());
  }

  selectCustomer(customer: Customer) {
    this.store.dispatch(new CustomerSelected(customer));
  }

  selectCurrentCustomer(customer: Customer) {
    if (!customer) {
      this.store.dispatch(new CustomerSelectedError('current customer undefined'));
    } else {
      this.store.dispatch(new SelectCurrentCustomer(customer));
    }
  }
}
