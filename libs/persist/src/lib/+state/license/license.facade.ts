import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { LicenseState } from './license.reducer';
import { licenseQuery } from './license.selectors';
import { LoadLicense, LicenseSelected, LoadSingleLicense, CheckoutLicense, ValidateLicense, RequestTrial, RequestInitialFeatureFlags, SameCustomerSelection, NewCustomerSelection, FeatureFlagError } from './license.actions';
import { map } from 'rxjs/operators';
import { Customer } from '@hcworkspace/data-models/estimate-models';
@Injectable({
  providedIn: 'root'
})
export class LicenseFacade {
  loaded$ = this.store.select(licenseQuery.getLoaded);
  flagsLoaded$ = this.store.select(licenseQuery.getFlagsLoaded);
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
  isCHLicenseFlag$ = this.featureFlagData$.pipe(map(data => data.TruEst_SwissLicense));
  featureMCAALabor$ = this.featureFlagData$.pipe(map(data => data.TruEst_MCAA_Labor));
  featureScheduleItems$ = this.featureFlagData$.pipe(map(data => data.TruEst_Schedule_Items));
  featureItemManager$ = this.featureFlagData$.pipe(map(data => data.TRUEST_ITEMMANAGER));
  featureTakeoffListMgmt$ = this.featureFlagData$.pipe(map(data => data.TruEst_TakeoffListMgmt));
  featureAppSettings$ = this.featureFlagData$.pipe(map(data => data.TruEst_Application_Settings));
  showSwissRegion$ = this.featureFlagData$.pipe(map(data => data.TruEst_Dev_ShowSwissRegion));
  isEUContent$ = this.featureFlagData$.pipe(map(data => data.TruEst_UKLicense || data.TruEst_SwissLicense));
  featureFlagContentSearch$ = this.featureFlagData$.pipe(map(data => data.TruEst_ContentSearch));
  featureIndustrySetting$ = this.featureFlagData$.pipe(map(data => data.TruEst_IndustrySetting));
  featureContacts$ = this.featureFlagData$.pipe(map(data=>data.TruEst_Contacts));
  featureCompanySetting$ = this.featureFlagData$.pipe(map( data => data.TruEst_CompanySetting));
  flagsByGroupLoaded$ = this.store.select(licenseQuery.getFlagsByGroupLoaded);
  featureNewTakeoff$ = this.featureFlagData$.pipe(map(data => data.TruEst_NewTakeoff));
  featureTerms$ = this.featureFlagData$.pipe(map(data => data.TruEst_Terms));
  featureCountLength$ = this.featureFlagData$.pipe(map(data => data.TruEst_Dev_SetCountLength));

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

  fetchInitialFeatureFlags() {
    this.store.dispatch(new RequestInitialFeatureFlags());
  }

  sameCustomerSelection() {
    this.store.dispatch(new SameCustomerSelection());
  }

  newCustomerSelection(customer: Customer) {
    this.store.dispatch(new NewCustomerSelection(customer));
  }

  featureFlagError() {
    this.store.dispatch(new FeatureFlagError());
  }
}
