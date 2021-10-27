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
  NewCustomerSelection,
} from './license.actions';
import { map } from 'rxjs/operators';
import { Customer } from '../models/customer.model';
@Injectable({
  providedIn: 'root',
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
  isUkLicenseFlag$ = this.featureFlagData$.pipe(map((data) => data.TruEst_UKLicense));
  isCHLicenseFlag$ = this.featureFlagData$.pipe(map((data) => data.TruEst_SwissLicense));
  featureMCAALabor$ = this.featureFlagData$.pipe(map((data) => data.TruEst_MCAA_Labor));
  featureScheduleItems$ = this.featureFlagData$.pipe(map((data) => data.TruEst_Schedule_Items));
  isEUContent$ = this.featureFlagData$.pipe(map((data) => data.TruEst_UKLicense || data.TruEst_SwissLicense));
  flagsByGroupLoaded$ = this.store.select(licenseQuery.getFlagsByGroupLoaded);
  featureProjectAttachments$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ProjectAttachments));
  hideSystems$ = this.featureFlagData$.pipe(map((data) => data.TruEst_Hide_Systems));
  featureProWBS$ = this.featureFlagData$.pipe(map((data) => data.TruEst_Dev_ProWBS));
  featureAssemblies$ = this.featureFlagData$.pipe(map((data) => data.TruEst_Assemblies));
  featureNewApplicationNavigation$ = this.store.select(licenseQuery.hasNewApplicationNavigation);
  featureContractManagement$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ContractManagement));
  featureServerSideCalculations$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ServerSideCalculations));
  featureEditCustomItems$ = this.featureFlagData$.pipe(map((data) => data.TruEst_Dev_EditCustomItems));
  featureTruEstLcSettings$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LC_Settings));
  featureCustomizeAssembly$ = this.featureFlagData$.pipe(map((data) => data.TruEst_CustomizeAssembly));
  featureDuplicateRowAuditTrail$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DuplicateRowAuditTrail));
  featureProFixedWBS$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ProFixedWBS));
  featureServerlessConversion$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ServerlessConversion));
  featureLineItemAttachments$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LineItemAttachments));
  featureProjects$ = this.featureFlagData$.pipe(map((data) => data.TruEst_Projects));
  featureDistributorManagement$ = this.featureFlagData$.pipe(map((data) => data.CX_Distributor_Management));
  featureDrawingList$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LC_DrawingList));
  featureTopazDiscovery$ = this.featureFlagData$.pipe(map((data) => data.TruEst_TopazDiscovery));
  featureLMP$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LMP));
  featureTruEstCXSupplierPricing$ = this.featureFlagData$.pipe(map((data) => data.TruEst_CX_Supplier_Pricing));
  featureAutomaticFittings$ = this.featureFlagData$.pipe(map((data) => data.TruEst_AutomaticFittings));

  constructor(private store: Store<{ license: LicenseState }>) {}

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
