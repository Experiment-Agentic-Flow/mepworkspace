import { computed, Injectable, Signal } from '@angular/core';
import { FeatureFlagsFacade } from '../+state/feature-flags/feature-flags.facade';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { toSignal } from '@angular/core/rxjs-interop';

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
  featureLineItemAttachments$ = this.featureFlagsFacade.featureLineItemAttachments$;
  featureLMP$ = this.featureFlagsFacade.featureLMP$;

  featureAutomaticFittings$ = this.featureFlagsFacade.featureAutomaticFittings$;
  featureImproveFavorites$ = this.featureFlagsFacade.featureImproveFavorites$;
  featureHvacIndustry$ = this.featureFlagsFacade.featureHvacIndustry$;
  featureHvacDynamicForms$ = this.featureFlagsFacade.featureHvacDynamicForms$;
  featureDevRecommendedTakeoff$ = this.featureFlagsFacade.featureDevRecommendedTakeoff$;
  featureTruEstDevTopazPriceUpdateMock$ = this.featureFlagsFacade.featureTruEstDevTopazPriceUpdateMock$;
  featureCalculationsStateMachine$ = this.featureFlagsFacade.featureCalculationsStateMachine$;

  featureBatchDrawingVersioning$ = this.featureFlagsFacade.featureBatchDrawingVersioning$;
  featureTopazUserPricing$ = this.featureFlagsFacade.featureTopazUserPricing$;

  featureDevTypicals$ = this.featureFlagsFacade.featureDevTypicals$;
  featureDevTypicalsGraphicalTakeoff$ = this.featureFlagsFacade.featureDevTypicalsGraphicalTakeoff$;
  featureMultipleDuplicateAuditTrail$ = this.featureFlagsFacade.featureMultipleDuplicateAuditTrail$;

  constructor(private featureFlagsFacade: FeatureFlagsFacade) {}

  featureFlagData = toSignal(this.featureFlagData$);

  getFlagStatus(featureFlagName: string): Signal<boolean> {
    return computed(() => this.featureFlagData()[featureFlagName]);
  }
}
