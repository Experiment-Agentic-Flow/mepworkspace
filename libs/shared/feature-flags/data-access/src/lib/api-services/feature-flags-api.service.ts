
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

  constructor(private featureFlagsFacade: FeatureFlagsFacade) {}

  getFeatureFlagStatus(featureFlagName: string): Observable<boolean> {
    return this.featureFlagsFacade.featureFlagData$.pipe(
      map((data) => data[featureFlagName])
    );
  }
}
