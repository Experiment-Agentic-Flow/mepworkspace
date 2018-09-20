 
 

import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { CustomerState, Customer, User } from './customer.reducer';
import { customerQuery } from './customer.selectors';
import { LoadCustomer, CustomerSelected, CreateUserCustomer, 
  //TIDUserDoesNotExist, CreateTIDUser, 
  UserCustomerCreated, 
  //AdminCustomerCreated, 
  //AdminCustomerCreatedError, CreateAdminCustomer, UserCustomerDelete, 
  SaveCustomer } from './customer.actions';

  @Injectable({
    providedIn: 'root'
  })
export class CustomerFacade {
  loaded$ = this.store.select(customerQuery.getLoaded);
  allCustomer$ = this.store.select(customerQuery.getAllCustomer);
  selectedCustomer$ = this.store.select(customerQuery.getSelectedCustomer);
   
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

  // addAdminCustomer(admin: User, customerid: string){
  //   this.store.dispatch(new CreateAdminCustomer(admin, customerid));
  // }

  userCustomerCreated(user: User){
    this.store.dispatch(new UserCustomerCreated());
  }
 
  // adminCustomerCreated(admin: User){
  //   this.store.dispatch(new AdminCustomerCreated(admin));
  // }
  // tidUserDoesNotExist(){
  //   this.store.dispatch(new  TIDUserDoesNotExist());
  // }

  // saveUser(user:User){
  //   this.store.dispatch(new CreateTIDUser(user));
  // }


  selectCustomer(customer: string) {
    this.store.dispatch(new CustomerSelected(customer));
  }

  // removeUserCustomer(selectedIndex: number, customerId: string, email: string, adminemail: string){
  //   this.store.dispatch(new UserCustomerDelete(selectedIndex, customerId, email, adminemail));
  // }
}
