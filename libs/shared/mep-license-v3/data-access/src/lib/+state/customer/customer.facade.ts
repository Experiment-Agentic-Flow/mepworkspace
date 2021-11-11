import { Inject, Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import * as fromCustomer from './customer.reducer';
import * as CustomerActions from './customer.actions';
import { customerQuery } from './customer.selectors';
import * as LicenseActions from './../license/license.actions';
import { MepLicenseConfig } from '../../config/mep-license.config';

@Injectable()
export class CustomerFacade {
  loaded$ = this.store.select(customerQuery.getLoaded);
  allCustomer$ = this.store.select(customerQuery.getAllCustomer);
  selectedCustomer$ = this.store.select(customerQuery.getSelectedCustomer);
  customerCount$ = this.store.select(customerQuery.getCustomerCount);
  customerSelected$ = this.store.select(customerQuery.customerSelected);
  customer$ = this.store.select(customerQuery.getCustomer);
  showCustomerSelection$ = this.store.select(customerQuery.getShowCustomerSelection);
  sku$ = this.store.select(customerQuery.getSku);
  
  constructor(
    private store: Store<fromCustomer.CustomerPartialState>,
    @Inject(MepLicenseConfig) private config: MepLicenseConfig
  ) {}

  loadAll() {
    this.store.dispatch(
      CustomerActions.LoadCustomer({ coreFeature: this.config.coreFeature, licenseType: this.config.licenseType })
    );
  }

  selectCustomer(customerId: string) {
    this.store.dispatch(LicenseActions.CheckoutLicense({ customerId: customerId }));
  }
}
