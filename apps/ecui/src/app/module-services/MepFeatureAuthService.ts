import { Injectable } from '@angular/core';
import { AuthFacade } from '@hcworkspace/ecui/twine-persist';
import { MepFeatureAuthApi } from '@hcworkspace/ecui/mepfeature';


// JIRA ref HON-4415 this has been separated from the MepFeatureApi to avoid circular dependencies between MepFeature module and Persist in the MepFeatureService

@Injectable({ providedIn: 'root' })
export class MepFeatureAuthService extends MepFeatureAuthApi {

  constructor(private authFacade: AuthFacade) { super(); }
  logout() {
    this.authFacade.logout();
  }
}
