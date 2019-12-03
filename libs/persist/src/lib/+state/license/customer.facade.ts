


import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { CustomerState, Customer, Region } from './customer.reducer';
import { customerQuery } from './customer.selectors';
import { LoadCustomer, CustomerSelected,
  //TIDUserDoesNotExist, CreateTIDUser,
  //AdminCustomerCreated,
  //AdminCustomerCreatedError, CreateAdminCustomer, UserCustomerDelete,
  SaveCustomer,
  SelectCurrentCustomer,
  CustomerSelectedError} from './customer.actions';
import { of } from 'rxjs';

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
  //TODO: use mock for now, get this from state once region selection item is done
  region$ = of(Region.US);


  constructor(private store: Store<{ customer: CustomerState }>) {}

  loadAll() {
    this.store.dispatch(new LoadCustomer());
  }

  saveCustomer(customer: Customer, customerId: string){
    this.store.dispatch(new SaveCustomer(customer, customerId));
  }


  selectCustomer(customer: Customer) {
    this.store.dispatch(new CustomerSelected(customer));
  }

  selectCurrentCustomer(customer: Customer) {
    if (!customer) {
      this.store.dispatch(new CustomerSelectedError("current customer undefined"));
    }
    else {
      this.store.dispatch(new SelectCurrentCustomer(customer));
    }
  }

}
