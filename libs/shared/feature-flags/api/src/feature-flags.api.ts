import { Observable } from 'rxjs';
/**
 * `FeatureFlagsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class FeatureFlagsApi {

  /**
   * Return the feature flag data for the given feature flag keys
   */
  abstract getFeatureFlagStatus(featureFlagName: string): Observable<boolean>;
}
