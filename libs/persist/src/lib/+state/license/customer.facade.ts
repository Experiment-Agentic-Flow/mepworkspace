import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { customerQuery } from './customer.selectors';
import {
  LoadCustomer,
  CustomerSelected,
  SaveCustomer,
  SelectCurrentCustomer,
  CustomerSelectedError,
  LoadCompanySettings,
  BuildCompanySettings
} from './customer.actions';
import { take } from 'rxjs/operators';
import { Customer, CustomerState, CompanySettings } from '@hcworkspace/data-models/estimate-models';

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
  companySettings$ = this.store.select(customerQuery.getCompanySettings);
  isCompanySettingsPending$ = this.store.select(customerQuery.getCompanySettingsPending);
  region$ = this.store.select(customerQuery.getRegion);
  sku$ = this.store.select(customerQuery.getSku);

  constructor(private store: Store<{ customer: CustomerState }>) {}

  loadAll() {
    this.store.dispatch(new LoadCustomer());
  }

  saveCustomer(customer: Customer, customerId: string) {
    this.store.dispatch(new SaveCustomer(customer, customerId));
  }

  loadCompanySettings(accountId: string) {
    this.companySettings$.pipe(take(1)).subscribe(companySettings => {
      if (companySettings.region == null) {
        //load settings from service only when state value is null
        this.store.dispatch(new LoadCompanySettings(accountId));
      }
    });
  }

  addCompanySettings(companySettings: CompanySettings){
    this.store.dispatch(new BuildCompanySettings(companySettings));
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
