import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { LicenseState } from './license.reducer';
import { licenseQuery } from './license.selectors';
import { ActivateLicense } from './license.actions';

@Injectable({
  providedIn: 'root'
})

export class LicenseFacade {
  loaded$ = this.store.select(licenseQuery.getLoaded);
  license$ = this.store.select(licenseQuery.license);
  customerClaimAcquired$ = this.store.select(licenseQuery.customerClaimAcquired);
  licenseActive$ = this.store.select(licenseQuery.licenseActive);
  activationComplete$ = this.store.select(licenseQuery.activationComplete);

  constructor(private store: Store<{ license: LicenseState }>) {  }

  activate() {
    this.store.dispatch(new ActivateLicense());
  }
}
