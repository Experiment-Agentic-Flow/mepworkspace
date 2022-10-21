import { Injectable } from '@angular/core';
import { MepFeatureAuthApi } from '@hcworkspace/shared/feature-flags/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

// JIRA ref HON-4415 this has been separated from the MepFeatureApi to avoid circular dependencies between MepFeature module and Persist in the MepFeatureService

@Injectable({ providedIn: 'root' })
export class FeatureFlagsAuthService extends MepFeatureAuthApi {
  constructor(private mepAuthenticationFacade: MepAuthenticateFacade) {
    super();
  }

  logout() {
    this.mepAuthenticationFacade.logout();
  }
}
