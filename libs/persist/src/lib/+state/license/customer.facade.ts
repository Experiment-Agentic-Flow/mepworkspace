 
 

import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { CustomerState, Customer, User } from './customer.reducer';
import { customerQuery } from './customer.selectors';
import { LoadCustomer, CustomerSelected, CreateUserCustomer, 
  //TIDUserDoesNotExist, CreateTIDUser, 
  UserCustomerCreated, 
  //AdminCustomerCreated, 
  //AdminCustomerCreatedError, CreateAdminCustomer, UserCustomerDelete, 
  SaveCustomer, 
  SelectCurrentCustomer} from './customer.actions';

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
  customerClaimAdded$ = this.store.select(customerQuery.getCustomerClaimAdded);

   
  constructor(private store: Store<{ customer: CustomerState }>) {}

  loadAll() {
    this.store.dispatch(new LoadCustomer());
  }

  saveCustomer(customer: Customer, customerId: string){
    this.store.dispatch(new SaveCustomer(customer, customerId));
  }

  addUserCustomer(user: User){
    this.store.dispatch(new CreateUserCustomer(user));
  }

  userCustomerCreated(user: User){
    this.store.dispatch(new UserCustomerCreated());
  }
 
  selectCustomer(customer: string) {
    this.store.dispatch(new CustomerSelected(customer));
  }

  selectCurrentCustomer() {
    this.store.dispatch(new SelectCurrentCustomer());
  }

}
