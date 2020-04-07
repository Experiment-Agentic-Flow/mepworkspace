import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { customerQuery } from './customer.selectors';
import {
  LoadCustomer,
  CustomerSelected,
  SelectCurrentCustomer,
  CustomerSelectedError
} from './customer.actions';
import { Customer, CustomerState } from '@hcworkspace/teklalicense'

@Injectable({
  providedIn: 'root'
})
export class CustomerFacade {
  loaded$ = this.store.select(customerQuery.getLoaded);
  allCustomer$ = this.store.select(customerQuery.getAllCustomer);
  selectedCustomer$ = this.store.select(customerQuery.getSelectedCustomer);
  customerSelected$ = this.store.select(customerQuery.customerSelected);
  customer$ = this.store.select(customerQuery.getCustomer);

  constructor(private store: Store<{ customer: CustomerState }>) { }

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
