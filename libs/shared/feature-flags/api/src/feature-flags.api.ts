import { Observable } from 'rxjs';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
/**
 * `FeatureFlagsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class FeatureFlagsApi {

  featureFlagData$: Observable<FeatureToggleData>;
  isUkLicenseFlag$: Observable<boolean>;
  isEmsV4$: Observable<boolean>;
  flagsLoaded$: Observable<boolean>;

  isNALicenseFlag$: Observable<boolean>;
  featureMCAALabor$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  featureDuplicateRowAuditTrail$: Observable<boolean>;
  featureProFixedWBS$: Observable<boolean>;
  featureLineItemAttachments$: Observable<boolean>;
  featureLMP$: Observable<boolean>;

  featureAutomaticFittings$: Observable<boolean>;
  featureProcurement$: Observable<boolean>;
  featureImproveFavorites$: Observable<boolean>;
  featureHvacIndustry$: Observable<boolean>;
  featureHvacDynamicForms$: Observable<boolean>;
  featureSplitPrimaryDrawing$: Observable<boolean>; 
  featureDevRecommendedTakeoff$: Observable<boolean>;
  featureTruEstDevTopazPriceUpdateMock$: Observable<boolean>;
  featureEstimateLevelWBS$: Observable<boolean>;
  featureMigrateLegacyItems$: Observable<boolean>;
  featureCalculationsStateMachine$: Observable<boolean>;

  featureAssemblyItemsEnhancements$: Observable<boolean>;
 
  featureBatchDrawingVersioning$: Observable<boolean>;
  featureTopazUserPricing$: Observable<boolean>;

  featureDevTypicals$: Observable<boolean>;

  /**
   * Return the feature flag data for the given feature flag keys
   */
  abstract getFeatureFlagStatus(featureFlagName: string): Observable<boolean>;
}
