import { Injectable } from "@angular/core";
import { map } from "rxjs";
import { featureFlagsQuery } from "./feature-flags.selectors";
import * as fromFeatureFlags from './feature-flags.reducer';
import { Store } from "@ngrx/store";

@Injectable()
export class FeatureFlagsFacade {
  featureFlagData$ = this.store.select(featureFlagsQuery.getFlagsData);
  flagsLoaded$ = this.store.select(featureFlagsQuery.getFlagsLoaded);
  flagsByGroupLoaded$ = this.store.select(featureFlagsQuery.getFlagsByGroupLoaded);

  isUkLicenseFlag$ = this.featureFlagData$.pipe(map((data) => data.TruEst_UKLicense ?? false));
  isEmsV4$ = this.store.select(featureFlagsQuery.getEmsV4Flag);

  isNALicenseFlag$ = this.featureFlagData$.pipe(map((data) => !data.TruEst_UKLicense));
  featureMCAALabor$ = this.featureFlagData$.pipe(map((data) => data.TruEst_MCAA_Labor ?? false));
  featureNECALabor$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_NECALabor ?? false));
  isEUContent$ = this.featureFlagData$.pipe(map((data) => data.TruEst_UKLicense ?? false));
  featureDuplicateRowAuditTrail$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DuplicateRowAuditTrail ?? false));
  featureProFixedWBS$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ProFixedWBS ?? false));
  featureLineItemAttachments$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LineItemAttachments ?? false));
  featureDistributorManagement$ = this.featureFlagData$.pipe(map((data) => data.CX_Distributor_Management ?? false));
  featureDistributorManagementUK$ = this.featureFlagData$.pipe(map((data) => data.CX_Distributor_Management_UK ?? false));
  featureLMP$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LMP ?? false));
  featureTruEstCXSupplierPricing$ = this.featureFlagData$.pipe(map((data) => data.TruEst_CX_Supplier_Pricing ?? false));
  featureTruEstCXSupplierPricingUK$ = this.featureFlagData$.pipe(map((data) => data.TruEst_CX_Supplier_Pricing_UK ?? false));
  featureTruEstCXSupplierPricingNAMech$ = this.featureFlagData$.pipe(
    map((data) => data.TruEst_CX_Supplier_Pricing_NAMech ?? false)
  );
  featureAutomaticFittings$ = this.featureFlagData$.pipe(map((data) => data.TruEst_AutomaticFittings ?? false));
  featureProcurement$ = this.featureFlagData$.pipe(map((data) => data.TruEst_CX_Procurement ?? false));
  featureImproveFavorites$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ImproveFavorites ?? false));
  featureHvacIndustry$ = this.featureFlagData$.pipe(map((data) => data.TruEst_HVAC ?? false));
  featureDevTopazDiscoveryNAMech$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_TopazDiscoveryNAMech ?? false));
  featureHvacDynamicForms$ = this.featureFlagData$.pipe(map((data) => data.TruEst_Hvac_Dynamic_Forms ?? false));
  featureDevEditAssemblyAfterTO$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_EditAssemblyAfterTO ?? false));
  featureSplitPrimaryDrawing$ = this.featureFlagData$.pipe(
    map((data) => data.TruEst_DEV_2DTakeoffCanvasSeparateWindow ?? false)
  );
  featureDevFavouritesNewUX$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_FavouritesNewUX ?? false));
  featureDevSaveEditedAssembly$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_SaveEditedAssembly ?? false));
  featureDevRecommendedTakeoff$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_RecommendedProducts ?? false));
  featureTruEstDevTopazPriceUpdateMock$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_TopazPriceUpdate_Mock ?? false));
  featureDistributorManagementNAMech$ = this.featureFlagData$.pipe(
    map((data) => data.CX_Distributor_Management_NAMech ?? false)
  );

  featureItemLibraryNew$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ItemLibraryNew ?? false));
  featureNewCompanyWBSPage$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_NewCompanyWBSPage ?? false));
  featureTopazExtendedAttributes$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_TopazExtendedAttributes ?? false));
  featureEstimateLevelWBS$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_EstimateLevelWBS ?? false));
  featureMigrateLegacyItems$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_MigrateLegacyItems ?? false));
  featureCalculationsStateMachine$ = this.featureFlagData$.pipe(map((data) => data.TruEst_Calculations_State_Machine ?? false));

  constructor(private store: Store<fromFeatureFlags.FeatureFlagsPartialState>) {}
}
