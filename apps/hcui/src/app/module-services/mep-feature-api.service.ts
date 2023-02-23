import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepFeatureApi } from '@hcworkspace/shared/feature-flags/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Injectable({ providedIn: 'root' })
export class MepFeatureApiService extends MepFeatureApi {
  licenseCheckedOut$: Observable<boolean>;
  sessionAcquired$: Observable<boolean>;
  region$: Observable<string>;

  constructor(
    mepAuthenticateFacade: MepAuthenticateFacade,
    appSettingsFacade: ApplicationSettingsFacade,
    licenseFacade: LicenseFacade
  ) {
    super();
    this.sessionAcquired$ = mepAuthenticateFacade.sessionAcquired$;
    this.licenseCheckedOut$ = licenseFacade.licenseCheckedOut$;
    this.region$ = appSettingsFacade.region$;
  }
}
