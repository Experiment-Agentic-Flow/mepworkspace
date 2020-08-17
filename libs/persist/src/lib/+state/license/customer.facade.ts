import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { customerQuery } from './customer.selectors';
import {
  LoadCustomer,
  CustomerSelected,
  SaveCustomer,
  SelectCurrentCustomer,
  CustomerSelectedError
} from './customer.actions';
import { Customer, CustomerState } from '@hcworkspace/data-models/estimate-models';
import { CustomerPartialState } from './customer.reducer';

@Injectable({
  providedIn: 'root'
})
export class CustomerFacade {
  loaded$ = this.store.select(customerQuery.getLoaded);
  allCustomer$ = this.store.select(customerQuery.getAllCustomer);
  selectedCustomer$ = this.store.select(customerQuery.getSelectedCustomer);
  customerCount$ = this.store.select(customerQuery.getCustomerCount);
  singleCustomer$ = this.store.select(customerQuery.getSingleCustomer);
  customerSelected$ = this.store.select(customerQuery.customerSelected);
  selectedOrSingle$ = this.store.select(customerQuery.selectedOrSingle);
  customer$ = this.store.select(customerQuery.getCustomer);
  sku$ = this.store.select(customerQuery.getSku);
  showCustomerSelection$ = this.store.select(customerQuery.getShowCustomerSelection);

  constructor(private store: Store<CustomerPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadCustomer());
  }

  saveCustomer(customer: Customer, customerId: string) {
    this.store.dispatch(new SaveCustomer(customer, customerId));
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
