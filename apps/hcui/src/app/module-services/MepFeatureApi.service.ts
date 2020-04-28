import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MepFeatureApi, MepFeatureService } from '@hcworkspace/mepfeature';
import { AuthFacade, LicenseFacade } from '@hcworkspace/persist';
import { CustomerFacade } from '@hcworkspace/persist';

@Injectable({ providedIn: 'root' })
export class MepFeatureApiService extends MepFeatureApi {
  licenseCheckedOut$: Observable<boolean>;
  sessionAcquired$: Observable<boolean>;
  region$: Observable<string>;

  constructor(
    authFacade: AuthFacade,
    customerFacade: CustomerFacade,
    licenseFacade: LicenseFacade,
    private mepFeatureService: MepFeatureService
  ) {
    super();
    this.sessionAcquired$ = authFacade.sessionAcquired$;
    this.licenseCheckedOut$ = licenseFacade.licenseCheckedOut$;
    this.region$ = customerFacade.region$;
  }

  fetchFeatureFlags() {
    return this.mepFeatureService.fetchFeatureFlags();
  }
}
