import { Injectable } from '@angular/core';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { Store } from '@ngrx/store';
import { map } from 'rxjs/operators';
import {
    CheckoutLicense,
    NewCustomerSelection,
    RequestInitialFeatureFlags,
    RequestTrial,
    SameCustomerSelection,
    ValidateLicense
} from './license.actions';
import { LicenseState } from './license.reducer';
import { licenseQuery } from './license.selectors';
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
  isNALicenseFlag$ = this.featureFlagData$.pipe(map((data) => !data.TruEst_UKLicense && !data.TruEst_SwissLicense));
  featureMCAALabor$ = this.featureFlagData$.pipe(map((data) => data.TruEst_MCAA_Labor));
  isEUContent$ = this.featureFlagData$.pipe(map((data) => data.TruEst_UKLicense || data.TruEst_SwissLicense));
  flagsByGroupLoaded$ = this.store.select(licenseQuery.getFlagsByGroupLoaded);
  hideSystems$ = this.featureFlagData$.pipe(map((data) => data.TruEst_Hide_Systems));
  featureContractManagement$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ContractManagement));
  featureServerSideCalculations$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ServerSideCalculations));
  featureDuplicateRowAuditTrail$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DuplicateRowAuditTrail));
  featureProFixedWBS$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ProFixedWBS));
  featureServerlessConversion$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ServerlessConversion));
  featureLineItemAttachments$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LineItemAttachments));
  featureDistributorManagement$ = this.featureFlagData$.pipe(map((data) => data.CX_Distributor_Management));
  featureDistributorManagementUK$ = this.featureFlagData$.pipe(map((data) => data.CX_Distributor_Management_UK));
  featureTopazDiscovery$ = this.featureFlagData$.pipe(map((data) => data.TruEst_TopazDiscovery));
  featureTopazDiscoveryUK$ = this.featureFlagData$.pipe(map((data) => data.TruEst_TopazDiscoveryUK));
  featureLMP$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LMP));
  featureTruEstCXSupplierPricing$ = this.featureFlagData$.pipe(map((data) => data.TruEst_CX_Supplier_Pricing));
  featureTruEstCXSupplierPricingUK$ = this.featureFlagData$.pipe(map((data) => data.TruEst_CX_Supplier_Pricing_UK));
  featureAutomaticFittings$ = this.featureFlagData$.pipe(map((data) => data.TruEst_AutomaticFittings));
  featureProcurement$ = this.featureFlagData$.pipe(map((data) => data.TruEst_CX_Procurement));
  featureCraftTableAssembly$ = this.featureFlagData$.pipe(map((data) => data.TruEst_CraftTableAssemblyTakeoff));
  featureDevAddTakeoffSaga$ = this.featureFlagData$.pipe(map((data) => data.TruEst_Dev_AddTakeoff_Saga));
  featureImproveFavorites$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ImproveFavorites));
  featureImproveIndustrySelection$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ImproveIndustrySelection));
  featureHvacIndustry$ = this.featureFlagData$.pipe(map((data) => data.TruEst_HVAC));
  featureDevNodeSolver$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_NodeSolver));
  featureMeasurementSummary$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LC_MeasurementSummary));
  featureDevBreadcrumbs$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_Breadcrumbs));
  featureDevRefactorTakeoff$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_RefactorTakeoff));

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
