import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthFacade, LicenseFacade, Logout } from '@hcworkspace/persist';
import { MepFeatureApi } from '@hcworkspace/mepfeature';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';

@Injectable({ providedIn: 'root' })
export class MepFeatureApiService extends MepFeatureApi {
  licenseCheckedOut$: Observable<boolean>;
  sessionAcquired$: Observable<boolean>;
  region$: Observable<string>;

  constructor(authFacade: AuthFacade, appSettingsFacade: ApplicationSettingsFacade, licenseFacade: LicenseFacade) {
    super();
    this.sessionAcquired$ = authFacade.sessionAcquired$;
    this.licenseCheckedOut$ = licenseFacade.licenseCheckedOut$;
    this.region$ = appSettingsFacade.region$;
  }
  
}

