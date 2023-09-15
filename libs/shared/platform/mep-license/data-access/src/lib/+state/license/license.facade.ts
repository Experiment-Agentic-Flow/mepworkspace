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
  featureTopazDiscoveryUK$ = this.featureFlagData$.pipe(map((data) => data.TruEst_TopazDiscoveryUK));
  isEmsV4$ = this.store.select(licenseQuery.getEmsV4Flag);

  isCHLicenseFlag$ = this.featureFlagData$.pipe(map((data) => data.TruEst_SwissLicense));
  isNALicenseFlag$ = this.featureFlagData$.pipe(map((data) => !data.TruEst_UKLicense && !data.TruEst_SwissLicense));
  featureMCAALabor$ = this.featureFlagData$.pipe(map((data) => data.TruEst_MCAA_Labor));
  isEUContent$ = this.featureFlagData$.pipe(map((data) => data.TruEst_UKLicense || data.TruEst_SwissLicense));
  flagsByGroupLoaded$ = this.store.select(licenseQuery.getFlagsByGroupLoaded);
  featureServerSideCalculations$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ServerSideCalculations));
  featureDuplicateRowAuditTrail$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DuplicateRowAuditTrail));
  featureProFixedWBS$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ProFixedWBS));
  featureServerlessConversion$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ServerlessConversion));
  featureLineItemAttachments$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LineItemAttachments));
  featureDistributorManagement$ = this.featureFlagData$.pipe(map((data) => data.CX_Distributor_Management));
  featureDistributorManagementUK$ = this.featureFlagData$.pipe(map((data) => data.CX_Distributor_Management_UK));
  featureLMP$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LMP));
  featureTruEstCXSupplierPricing$ = this.featureFlagData$.pipe(map((data) => data.TruEst_CX_Supplier_Pricing));
  featureTruEstCXSupplierPricingUK$ = this.featureFlagData$.pipe(map((data) => data.TruEst_CX_Supplier_Pricing_UK));
  featureAutomaticFittings$ = this.featureFlagData$.pipe(map((data) => data.TruEst_AutomaticFittings));
  featureProcurement$ = this.featureFlagData$.pipe(map((data) => data.TruEst_CX_Procurement));
  featureCraftTableAssembly$ = this.featureFlagData$.pipe(map((data) => data.TruEst_CraftTableAssemblyTakeoff));
  featureImproveFavorites$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ImproveFavorites));
  featureHvacIndustry$ = this.featureFlagData$.pipe(map((data) => data.TruEst_HVAC));
  featureDevNodeSolver$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_NodeSolver));
  featureDevBreadcrumbs$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_Breadcrumbs));
  featureDevRefactorTakeoff$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_RefactorTakeoff));
  featureDevRefactorAssemblyTakeoff$ = this.featureFlagData$.pipe(
    map((data) => data.TruEst_DEV_RefactorAssemblyTakeoff)
  );
  featureLinkUnlinkAnnotation$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LinkUnlinkAnnotation));
  featureDeleteTakeoffSaga$ = this.featureFlagData$.pipe(map((data) => data.TruEst_Dev_DeleteTakeoff_Saga));
  featureDevRefactorCustomTakeoff$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_RefactorCustomTakeoff));
  featureImproveFinalPricing$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ImproveFinalPricing));
  featureOverlaySettings$ = this.featureFlagData$.pipe(map((data) => data.TruEst_OverlaySettings));
  featureDevAutoRenameDrawing$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LC_DEV_RecogniseDrawingNameOCR));
  featureDevWorkbenchDrilldowns$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_WorkbenchDrilldowns));
  featureDevTopazDiscoveryNAMech$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_TopazDiscoveryNAMech));
  featureDevAlternates$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_Alternates));
  featureDevAutomaticFittingsPreview$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_AutomaticFittingsPreview));
  featureHvacDynamicForms$ = this.featureFlagData$.pipe(map((data) => data.TruEst_Hvac_Dynamic_Forms));
  featureDevEditAssemblyAfterTO$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_EditAssemblyAfterTO));
  featureDuplicateEstimate$ = this.featureFlagData$.pipe(map((data) => data.TruEst_TruEst_DEV_DuplicateEstimate));

  constructor(private store: Store<fromLicense.LicensePartialState>) {}

  newCustomerSelection(customer: Customer) {
    this.store.dispatch(LicenseActions.newCustomerSelection({ customer }));
  }

  sameCustomerSelection() {
    this.store.dispatch(LicenseActions.sameCustomerSelection());
  }
}
