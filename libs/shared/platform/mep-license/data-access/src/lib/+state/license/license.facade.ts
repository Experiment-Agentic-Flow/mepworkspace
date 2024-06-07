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
  isEmsV4$ = this.store.select(licenseQuery.getEmsV4Flag);

  isNALicenseFlag$ = this.featureFlagData$.pipe(map((data) => !data.TruEst_UKLicense));
  featureMCAALabor$ = this.featureFlagData$.pipe(map((data) => data.TruEst_MCAA_Labor));
  featureNECALabor$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_NECALabor));
  isEUContent$ = this.featureFlagData$.pipe(map((data) => data.TruEst_UKLicense));
  flagsByGroupLoaded$ = this.store.select(licenseQuery.getFlagsByGroupLoaded);
  featureDuplicateRowAuditTrail$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DuplicateRowAuditTrail));
  featureProFixedWBS$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ProFixedWBS));
  featureLineItemAttachments$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LineItemAttachments));
  featureLMP$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LMP));

  featureAutomaticFittings$ = this.featureFlagData$.pipe(map((data) => data.TruEst_AutomaticFittings));
  featureProcurement$ = this.featureFlagData$.pipe(map((data) => data.TruEst_CX_Procurement));
  featureImproveFavorites$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ImproveFavorites));
  featureHvacIndustry$ = this.featureFlagData$.pipe(map((data) => data.TruEst_HVAC));
  featureDevTopazDiscoveryNAMech$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_TopazDiscoveryNAMech));
  featureHvacDynamicForms$ = this.featureFlagData$.pipe(map((data) => data.TruEst_Hvac_Dynamic_Forms));
  featureDevEditAssemblyAfterTO$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_EditAssemblyAfterTO));
  featureSplitPrimaryDrawing$ = this.featureFlagData$.pipe(
    map((data) => data.TruEst_DEV_2DTakeoffCanvasSeparateWindow)
  );
  featureDevFavouritesNewUX$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_FavouritesNewUX));
  featureDevSaveEditedAssembly$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_SaveEditedAssembly));
  featureDevRecommendedTakeoff$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_RecommendedProducts));
  featureAssemblyItemsEnhancements$ = this.featureFlagData$.pipe(map((data) => data.CT_AssemblyItemsEnhancements));
  featureTruEstDevTopazPriceUpdateMock$ = this.featureFlagData$.pipe(
    map((data) => data.TruEst_DEV_TopazPriceUpdate_Mock)
  );

  featureItemLibraryNew$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ItemLibraryNew));
  featureNewCompanyWBSPage$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_NewCompanyWBSPage));
  featureEstimateLevelWBS$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_EstimateLevelWBS));
  featureMigrateLegacyItems$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_MigrateLegacyItems));
  featureCalculationsStateMachine$ = this.featureFlagData$.pipe(map((data) => data.TruEst_Calculations_State_Machine));
  featureBatchDrawingVersioning$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LC_BatchDrawingVersioning));
  featureTopazUserPricing$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_TopazUserPricing));
  featureRealignDrawings$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LC_RealignDrawings));

  featureDevTypicals$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_Typicals));

  constructor(private store: Store<fromLicense.LicensePartialState>) {}

  newCustomerSelection(customer: Customer) {
    this.store.dispatch(LicenseActions.newCustomerSelection({ customer }));
  }

  sameCustomerSelection() {
    this.store.dispatch(LicenseActions.sameCustomerSelection());
  }
}
