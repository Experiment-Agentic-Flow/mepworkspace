import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { CustomerState } from './customer.reducer';
import { customerQuery } from './customer.selectors';
import { LoadCustomer, CustomerSelected } from './customer.actions';

@Injectable()
export class CustomerFacade {
  loaded$ = this.store.select(customerQuery.getLoaded);
  allCustomer$ = this.store.select(customerQuery.getAllCustomer);
  selectedCustomer$ = this.store.select(customerQuery.getSelectedCustomer);

  constructor(private store: Store<{ customer: CustomerState }>) {}

  loadAll() {
    this.store.dispatch(new LoadCustomer());
  }

  selectCustomer(customer: string) {
    this.store.dispatch(new CustomerSelected(customer));
  }
}
