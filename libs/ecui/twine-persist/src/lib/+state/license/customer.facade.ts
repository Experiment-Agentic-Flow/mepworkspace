import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { customerQuery } from './customer.selectors';
import {
  LoadCustomer,
  AddCustomerClaim
} from './customer.actions';
import { Customer, CustomerState } from '@hcworkspace/ecui/meplicense'

@Injectable({
  providedIn: 'root'
})
export class CustomerFacade {
  loaded$ = this.store.select(customerQuery.getLoaded);
  customer$ = this.store.select(customerQuery.getCustomer);
  error$ = this.store.select(customerQuery.getError);

  constructor(private store: Store<{ customer: CustomerState }>) { }

  loadAll() {
    this.store.dispatch(new LoadCustomer());
  }

  addCustomerClaim(customer: Customer) {
    this.store.dispatch(new AddCustomerClaim(customer));
  }
}
