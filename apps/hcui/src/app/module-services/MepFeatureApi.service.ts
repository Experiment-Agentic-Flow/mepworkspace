import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthFacade, LicenseFacade } from '@hcworkspace/persist';
import { MepFeatureApi } from '@hcworkspace/mepfeature';
import { CustomerFacade } from '@hcworkspace/persist';

@Injectable({ providedIn: 'root' })
export class MepFeatureApiService extends MepFeatureApi {
  licenseCheckedOut$: Observable<boolean>;
  sessionAcquired$: Observable<boolean>;
  region$: Observable<string>;

  constructor(private authFacade: AuthFacade, customerFacade: CustomerFacade, licenseFacade: LicenseFacade) {
    super();
    this.sessionAcquired$ = authFacade.sessionAcquired$;
    this.licenseCheckedOut$ = licenseFacade.licenseCheckedOut$;
    this.region$ = customerFacade.region$;
  }

  logout() {
    this.authFacade.logout();
  }
}
