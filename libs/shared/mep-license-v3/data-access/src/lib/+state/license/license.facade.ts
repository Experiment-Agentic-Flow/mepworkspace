import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import { Customer } from '@hcworkspace/shared/mep-license-v3/model';

import * as LicenseActions from './license.actions';
import * as fromLicense from './license.reducer';
import { licenseQuery } from './license.selectors';

@Injectable()
export class LicenseFacade {
  loaded$ = this.store.select(licenseQuery.getLicenseLoaded);
  licenseCheckedOut$ = this.store.select(licenseQuery.licenseCheckedOut);

  constructor(private store: Store<fromLicense.LicensePartialState>) {}

  newCustomerSelection(customer: Customer) {
    this.store.dispatch(LicenseActions.newCustomerSelection({ customer: customer }));
  }

  sameCustomerSelection() {
    this.store.dispatch(LicenseActions.sameCustomerSelection());
  }
}
