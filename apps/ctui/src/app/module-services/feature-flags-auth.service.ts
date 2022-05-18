import { Injectable } from '@angular/core';
import { MepFeatureAuthApi } from '@hcworkspace/shared/feature-flags/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

@Injectable({ providedIn: 'root' })
export class FeatureFlagsAuthService extends MepFeatureAuthApi {
  constructor(private mepAuthenticationFacade: MepAuthenticateFacade) {
    super();
  }

  logout() {
    this.mepAuthenticationFacade.logoutStart();
  }
}
