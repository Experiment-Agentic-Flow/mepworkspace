 
 

import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { CustomerState, Customer } from './customer.reducer';
import { customerQuery } from './customer.selectors';
import { LoadCustomer, CustomerSelected,
  //TIDUserDoesNotExist, CreateTIDUser, 
  //AdminCustomerCreated, 
  //AdminCustomerCreatedError, CreateAdminCustomer, UserCustomerDelete, 
  SaveCustomer, 
  SelectCurrentCustomer,
  CustomerSelectedError,
  LoadCustomerSettings as LoadCustomerSettings,
  AddCustomerSettings as AddCustomerSettings} from './customer.actions';
import { CompanySettings } from '../../license/models/company-settings.model';
import { map, take } from 'rxjs/operators';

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
  region$ = this.store.select(customerQuery.getCustomerRegion);
  isCustomerSettingsPending$ = this.store.select(customerQuery.getCustomerSettingsPending);

   
  constructor(private store: Store<{ customer: CustomerState }>) {}

  loadAll() {
    this.store.dispatch(new LoadCustomer());
  }

  saveCustomer(customer: Customer, customerId: string){
    this.store.dispatch(new SaveCustomer(customer, customerId));
  }

  loadCustomerSettings(accountId:string) {
    this.region$.pipe(
      take(1),
      map(region => { 
        if (region == null) {
          //load settings from service only when state value is null
          this.store.dispatch(new LoadCustomerSettings(accountId));
        }
      })
    ).subscribe();
  } 

  addCustomerSettings(regionSettings: CompanySettings) {
    this.store.dispatch(new AddCustomerSettings(regionSettings));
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
