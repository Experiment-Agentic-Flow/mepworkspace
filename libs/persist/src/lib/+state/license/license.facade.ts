import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { LicenseState } from './license.reducer';
import { licenseQuery } from './license.selectors';
import { LoadLicense, LicenseSelected, LoadSingleLicense, AcquireCustomerClaim } from './license.actions';

@Injectable({
  providedIn: 'root'
})
export class LicenseFacade {
  loaded$ = this.store.select(licenseQuery.getLoaded);
  allLicense$ = this.store.select(licenseQuery.getAllLicense);
  selectedLicense$ = this.store.select(licenseQuery.getSelectedLicense);
  licenseSelected$ = this.store.select(licenseQuery.licenseSelected);
  license$ = this.store.select(licenseQuery.license);

  constructor(private store: Store<{ license: LicenseState }>) {}

  loadAll() {
    this.store.dispatch(new LoadLicense());
  }

  loadSingle(customerId : string, sku: string)
  {
    this.store.dispatch(new LoadSingleLicense(customerId, sku));
  }

  // loadSingle() {
  //   this.store.dispatch(new LoadSingle());
  // }

  selectLicense(license: string) {
    this.store.dispatch(new LicenseSelected(license));
  }

  acquireCustomerClaim(customerId: string) {
    this.store.dispatch(new AcquireCustomerClaim(customerId));
  }
}
