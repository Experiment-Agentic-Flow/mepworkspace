
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { FeatureFlagsFacade } from '../+state/feature-flags/feature-flags.facade';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

/**
 * `FeatureFlagsApiService`
 * Implements the FeatureFlagsApi interface that provides access to license related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the FeatureFlagsApi. It is not intended to be used directly.
 * Consumers should instead inject the FeatureFlagsApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class FeatureFlagsApiService implements FeatureFlagsApi {

  featureFlagData$ = this.featureFlagsFacade.featureFlagData$;
  isUkLicenseFlag$ = this.featureFlagsFacade.isUkLicenseFlag$;
  isEmsV4$ = this.featureFlagsFacade.isEmsV4$;
  flagsLoaded$ = this.featureFlagsFacade.flagsLoaded$;

  isNALicenseFlag$ = this.featureFlagsFacade.isNALicenseFlag$;
  featureMCAALabor$ = this.featureFlagsFacade.featureMCAALabor$;
  isEUContent$ = this.featureFlagsFacade.isEUContent$;
  featureDuplicateRowAuditTrail$ = this.featureFlagsFacade.featureDuplicateRowAuditTrail$;
  featureProFixedWBS$ = this.featureFlagsFacade.featureProFixedWBS$;
  featureLineItemAttachments$ = this.featureFlagsFacade.featureLineItemAttachments$;
  featureLMP$ = this.featureFlagsFacade.featureLMP$;

  featureAutomaticFittings$ = this.featureFlagsFacade.featureAutomaticFittings$;
  featureProcurement$ = this.featureFlagsFacade.featureProcurement$;
  featureImproveFavorites$ = this.featureFlagsFacade.featureImproveFavorites$;
  featureHvacIndustry$ = this.featureFlagsFacade.featureHvacIndustry$;
  featureHvacDynamicForms$ = this.featureFlagsFacade.featureHvacDynamicForms$;
  featureSplitPrimaryDrawing$ = this.featureFlagsFacade.featureSplitPrimaryDrawing$;
  featureDevRecommendedTakeoff$ = this.featureFlagsFacade.featureDevRecommendedTakeoff$;
  featureTruEstDevTopazPriceUpdateMock$ =  this.featureFlagsFacade.featureTruEstDevTopazPriceUpdateMock$;
  featureEstimateLevelWBS$ = this.featureFlagsFacade.featureEstimateLevelWBS$;
  featureMigrateLegacyItems$ = this.featureFlagsFacade.featureMigrateLegacyItems$;
  featureCalculationsStateMachine$ = this.featureFlagsFacade.featureCalculationsStateMachine$;

  featureAssemblyItemsEnhancements$ = this.featureFlagsFacade.featureAssemblyItemsEnhancements$;
 
  featureBatchDrawingVersioning$ = this.featureFlagsFacade.featureBatchDrawingVersioning$;
  featureTopazUserPricing$ = this.featureFlagsFacade.featureTopazUserPricing$;

  featureDevTypicals$ = this.featureFlagsFacade.featureDevTypicals$;

  constructor(private featureFlagsFacade: FeatureFlagsFacade) {}

  getFeatureFlagStatus(featureFlagName: string): Observable<boolean> {
    return this.featureFlagsFacade.featureFlagData$.pipe(
      map((data) => data[featureFlagName])
    );
  }
}
