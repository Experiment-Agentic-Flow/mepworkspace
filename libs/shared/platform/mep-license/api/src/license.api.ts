import { Observable } from 'rxjs';
/**
 * `LicenseApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class LicenseApi {

  /**
   * Return the feature flag data for the given feature flag keys
   */
  abstract getFeatureFlagStatus(featureFlagName: string): Observable<boolean>;
}
