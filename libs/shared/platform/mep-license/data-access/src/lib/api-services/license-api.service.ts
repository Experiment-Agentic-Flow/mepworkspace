import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { LicenseFacade } from '../+state/license/license.facade';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';

/**
 * `LicenseApiService`
 * Implements the LicenseApi interface that provides access to license related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the LicenseApi. It is not intended to be used directly.
 * Consumers should instead inject the LicenseApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class LicenseApiService implements LicenseApi {

  constructor(private licenseFacade: LicenseFacade) {}

  getFeatureFlagStatus(featureFlagName: string): Observable<boolean> {
    return this.licenseFacade.featureFlagData$.pipe(
      map((data) => data[featureFlagName])
    );
  }
}
