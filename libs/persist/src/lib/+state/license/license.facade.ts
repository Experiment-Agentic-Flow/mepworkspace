import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { LicenseState } from './license.reducer';
import { licenseQuery } from './license.selectors';
import { LoadLicense, LicenseSelected, LoadSingleLicense, CheckoutLicense, ValidateLicense, RequestTrial, RequestFeatureFlags } from './license.actions';
import { map, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class LicenseFacade {
  loaded$ = this.store.select(licenseQuery.getLoaded);
  allLicense$ = this.store.select(licenseQuery.getAllLicense);
  selectedLicense$ = this.store.select(licenseQuery.getSelectedLicense);
  licenseSelected$ = this.store.select(licenseQuery.licenseSelected);
  license$ = this.store.select(licenseQuery.license);
  licenseCheckedOut$ = this.store.select(licenseQuery.licenseCheckedOut);
  customerClaimAcquired$ = this.store.select(licenseQuery.customerClaimAcquired);
  licenseValid$ = this.store.select(licenseQuery.licenseValid);
  validationComplete$ = this.store.select(licenseQuery.validationComplete);
  trialRequestSucceeded$ = this.store.select(licenseQuery.trialRequestSucceeded);
  trialExpired$ = this.store.select(licenseQuery.trialExpired);
  featureFlagsAcquired$ = this.store.select(licenseQuery.featureFlagsAcquired);
  featureFlagData$ = this.store.select(licenseQuery.featureFlagData);
  isUkLicenseFlag$ = this.featureFlagData$.pipe(map(data => data.TruEst_UKLicense));
  featurePhysicalDrawings$ = this.featureFlagData$.pipe(map(data => data.TruEst_Drawings_PhysicalDrawingList));
  featureMCAALabor$ = this.featureFlagData$.pipe(map(data => data.TruEst_MCAA_Labor));
  featureSchedule_Items$ = this.featureFlagData$.pipe(map(data => data.TruEst_Schedule_Items));

  constructor(private store: Store<{ license: LicenseState }>) { }

  loadAll() {
    this.store.dispatch(new LoadLicense());
  }

  loadSingle(customerId: string, sku: string) {
    this.store.dispatch(new LoadSingleLicense(customerId, sku));
  }

  selectLicense(license: string) {
    this.store.dispatch(new LicenseSelected(license));
  }

  checkout(sku: string) {
    this.store.dispatch(new CheckoutLicense(sku));
  }

  validate() {
    this.store.dispatch(new ValidateLicense());
  }

  requestTrial() {
    this.store.dispatch(new RequestTrial());
  }

  fetchFeatureFlags() {
    this.store.dispatch(new RequestFeatureFlags());
  }
}