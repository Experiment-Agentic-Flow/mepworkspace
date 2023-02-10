import { Injectable } from '@angular/core';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { Store } from '@ngrx/store';
import { map } from 'rxjs/operators';

import * as LicenseActions from './license.actions';
import * as fromLicense from './license.reducer';
import { licenseQuery } from './license.selectors';

@Injectable()
export class LicenseFacade {
  loaded$ = this.store.select(licenseQuery.getLicenseLoaded);
  licenseCheckedOut$ = this.store.select(licenseQuery.licenseCheckedOut);
  license$ = this.store.select(licenseQuery.getLicense);
  featureFlagData$ = this.store.select(licenseQuery.getFlagsData);
  flagsLoaded$ = this.store.select(licenseQuery.getFlagsLoaded);

  isUkLicenseFlag$ = this.featureFlagData$.pipe(map((data) => data.TruEst_UKLicense));
  featureTopazDiscovery$ = this.featureFlagData$.pipe(map((data) => data.TruEst_TopazDiscovery));
  featureTopazDiscoveryUK$ = this.featureFlagData$.pipe(map((data) => data.TruEst_TopazDiscoveryUK));
  isEmsV4$ = this.store.select(licenseQuery.getEmsV4Flag);

  constructor(private store: Store<fromLicense.LicensePartialState>) {}

  newCustomerSelection(customer: Customer) {
    this.store.dispatch(LicenseActions.newCustomerSelection({ customer }));
  }

  sameCustomerSelection() {
    this.store.dispatch(LicenseActions.sameCustomerSelection());
  }
}
