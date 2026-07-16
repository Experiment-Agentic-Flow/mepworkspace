import { Observable } from 'rxjs';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Signal } from '@angular/core';
/**
 * `FeatureFlagsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class FeatureFlagsApi {
  featureFlagData$: Observable<FeatureToggleData>;
  isUkLicenseFlag$: Observable<boolean>;
  isUkLicense: Signal<boolean>;
  isEmsV4$: Observable<boolean>;
  flagsLoaded$: Observable<boolean>;
  flagsByGroupLoaded$: Observable<boolean>;
  isNALicenseFlag$: Observable<boolean>;
  isNALicense: Signal<boolean>;
  isEUContent$: Observable<boolean>;
  isSendToERPEnabled$: Observable<boolean>;
  
  /**
   * Return the feature flag data for the given feature flag keys
   */
  abstract getFlagStatus(featureFlagName: string): Signal<boolean>;
}
