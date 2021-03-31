import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { LicenseState } from './license.reducer';
import { licenseQuery } from './license.selectors';
import {
  CheckoutLicense,
  ValidateLicense,
  RequestTrial,
  RequestInitialFeatureFlags,
  SameCustomerSelection,
  NewCustomerSelection
} from './license.actions';
import { map } from 'rxjs/operators';
import { Customer } from '../models/customer.model';
@Injectable({
  providedIn: 'root'
})
export class LicenseFacade {
  loaded$ = this.store.select(licenseQuery.getLoaded);
  flagsLoaded$ = this.store.select(licenseQuery.getFlagsLoaded);
  license$ = this.store.select(licenseQuery.license);
  licenseCheckedOut$ = this.store.select(licenseQuery.licenseCheckedOut);
  customerClaimAcquired$ = this.store.select(licenseQuery.customerClaimAcquired);
  licenseValid$ = this.store.select(licenseQuery.licenseValid);
  validationComplete$ = this.store.select(licenseQuery.validationComplete);
  trialExpired$ = this.store.select(licenseQuery.trialExpired);
  featureFlagsAcquired$ = this.store.select(licenseQuery.featureFlagsAcquired);
  featureFlagData$ = this.store.select(licenseQuery.featureFlagData);
  isUkLicenseFlag$ = this.featureFlagData$.pipe(map(data => data.TruEst_UKLicense));
  isCHLicenseFlag$ = this.featureFlagData$.pipe(map(data => data.TruEst_SwissLicense));
  featureMCAALabor$ = this.featureFlagData$.pipe(map(data => data.TruEst_MCAA_Labor));
  featureScheduleItems$ = this.featureFlagData$.pipe(map(data => data.TruEst_Schedule_Items));
  featureTakeoffListMgmt$ = this.featureFlagData$.pipe(map(data => data.TruEst_TakeoffListMgmt));
  featureAppSettings$ = this.featureFlagData$.pipe(map(data => data.TruEst_Application_Settings));
  isEUContent$ = this.featureFlagData$.pipe(map(data => data.TruEst_UKLicense || data.TruEst_SwissLicense));
  featureSites$ = this.featureFlagData$.pipe(map(data => data.TruEst_Sites));
  flagsByGroupLoaded$ = this.store.select(licenseQuery.getFlagsByGroupLoaded);
  featureNewTakeoff$ = this.featureFlagData$.pipe(map(data => data.TruEst_NewTakeoff));
  hideSystems$ = this.featureFlagData$.pipe(map(data => data.TruEst_Hide_Systems));
  featureNewSummary$ = this.featureFlagData$.pipe(map(data => data.TruEst_Summary));
  featureWBS$ = this.featureFlagData$.pipe(map(data => data.TruEst_Dev_BaseWBS));
  featureContracts$ = this.featureFlagData$.pipe(map(data => data.TruEst_Contracts));
  featurePurchaseOrders$ = this.featureFlagData$.pipe(map(data => data.TruEst_PurchaseOrders));
  featureAssemblies$ = this.featureFlagData$.pipe(map(data => data.TruEst_Assemblies));
  featureServerlessConversion$ = this.featureFlagData$.pipe(map(data => data.TruEst_ServerlessConversion));
  featureBaseManageWBS$ = this.featureFlagData$.pipe(map(data => data.TruEst_Dev_BaseManageWBS));
  featureNewApplicationNavigation$ = this.featureFlagData$.pipe(map(data => data.TruEst_NewApplicationNavigation));
  featureContractManagement$ = this.featureFlagData$.pipe(map(data => data.TruEst_ContractManagement));

  constructor(private store: Store<{ license: LicenseState }>) { }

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
}
