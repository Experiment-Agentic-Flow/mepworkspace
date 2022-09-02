import { Inject, Injectable } from '@angular/core';
import { LicenseType } from '@hcworkspace/shared/mep-license-v3/model';
import { Store } from '@ngrx/store';
import { MepLicenseConfig } from '../../config/mep-license.config';
import * as LicenseActions from './../license/license.actions';
import * as CustomerActions from './customer.actions';
import * as fromCustomer from './customer.reducer';
import { customerQuery } from './customer.selectors';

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
  selectedCustomerId$ = this.store.select(customerQuery.getSelectedId);

  constructor(
    private store: Store<fromCustomer.CustomerPartialState>,
    @Inject(MepLicenseConfig) private config: MepLicenseConfig
  ) { }

  loadAll() {
    this.store.dispatch(
      CustomerActions.LoadCustomer()
    );
  }

  selectCustomer(customerId: string, licenseType: LicenseType) {
    this.store.dispatch(LicenseActions.loadLicense({ customerId: customerId, licenseType }));
  }
}
