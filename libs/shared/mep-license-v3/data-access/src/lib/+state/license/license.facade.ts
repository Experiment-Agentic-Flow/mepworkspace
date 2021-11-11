import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Customer } from '@hcworkspace/shared/mep-license-v3/model';
import * as fromLicense from './license.reducer';
import { licenseQuery } from './license.selectors';
import * as LicenseActions from './license.actions';
@Injectable()
export class LicenseFacade {
  loaded$ = this.store.select(licenseQuery.getLicenseLoaded);
  licenseCheckedOut$ = this.store.select(licenseQuery.licenseCheckedOut);

  constructor(private store: Store<fromLicense.LicensePartialState>) {}

  newCustomerSelection(customer: Customer) {
    this.store.dispatch(LicenseActions.NewCustomerSelection({ customer: customer }));
  }

  sameCustomerSelection() {
    this.store.dispatch(LicenseActions.SameCustomerSelection());
  }
}
