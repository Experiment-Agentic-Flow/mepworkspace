import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import { map } from "rxjs";
import * as fromFeatureFlags from './feature-flags.reducer';
import { featureFlagsQuery } from "./feature-flags.selectors";

@Injectable()
export class FeatureFlagsFacade {
  featureFlagData$ = this.store.select(featureFlagsQuery.getFlagsData);
  flagsLoaded$ = this.store.select(featureFlagsQuery.getFlagsLoaded);
  flagsByGroupLoaded$ = this.store.select(featureFlagsQuery.getFlagsByGroupLoaded);

  isUkLicenseFlag$ = this.featureFlagData$.pipe(map((data) => data.TruEst_UKLicense ?? false));
  isEmsV4$ = this.store.select(featureFlagsQuery.getEmsV4Flag);

  isNALicenseFlag$ = this.featureFlagData$.pipe(map((data) => !data.TruEst_UKLicense));
  featureMCAALabor$ = this.featureFlagData$.pipe(map((data) => data.TruEst_MCAA_Labor ?? false));
  isEUContent$ = this.featureFlagData$.pipe(map((data) => data.TruEst_UKLicense ?? false));
  featureDuplicateRowAuditTrail$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DuplicateRowAuditTrail ?? false));
  featureProFixedWBS$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ProFixedWBS ?? false));
  featureLineItemAttachments$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LineItemAttachments ?? false));
  featureLMP$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LMP ?? false));

  featureAutomaticFittings$ = this.featureFlagData$.pipe(map((data) => data.TruEst_AutomaticFittings ?? false));
  featureProcurement$ = this.featureFlagData$.pipe(map((data) => data.TruEst_CX_Procurement ?? false));
  featureImproveFavorites$ = this.featureFlagData$.pipe(map((data) => data.TruEst_ImproveFavorites ?? false));
  featureHvacIndustry$ = this.featureFlagData$.pipe(map((data) => data.TruEst_HVAC ?? false));
  featureHvacDynamicForms$ = this.featureFlagData$.pipe(map((data) => data.TruEst_Hvac_Dynamic_Forms ?? false));
  featureSplitPrimaryDrawing$ = this.featureFlagData$.pipe(
    map((data) => data.TruEst_DEV_2DTakeoffCanvasSeparateWindow ?? false)
  );
  featureDevRecommendedTakeoff$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_RecommendedProducts ?? false));
  featureTruEstDevTopazPriceUpdateMock$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_TopazPriceUpdate_Mock ?? false));
  featureMigrateLegacyItems$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_MigrateLegacyItems ?? false));
  featureCalculationsStateMachine$ = this.featureFlagData$.pipe(map((data) => data.TruEst_Calculations_State_Machine ?? false));

  featureBatchDrawingVersioning$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LC_BatchDrawingVersioning  ?? false));
  featureTopazUserPricing$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_TopazUserPricing  ?? false));

  featureDevTypicals$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_Typicals  ?? false));

  featureDevCreateEstimateIssue$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_CreateEstimateIssue  ?? false));

  featureDevTSIUPCCodePricing$ = this.featureFlagData$.pipe(map((data) => data.TruEst_DEV_TSIUPCCodePricing  ?? false));

  constructor(private store: Store<fromFeatureFlags.FeatureFlagsPartialState>) { }

}
