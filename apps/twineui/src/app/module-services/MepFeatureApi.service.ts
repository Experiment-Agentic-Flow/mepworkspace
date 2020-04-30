import { Injectable } from "@angular/core";
import { Observable } from 'rxjs';
import { AuthFacade, LicenseFacade } from "@hcworkspace/persist";
import { MepFeatureApi } from "@hcworkspace/mepfeature";

@Injectable({ providedIn: 'root' })
export class MepFeatureApiService extends MepFeatureApi {
  
  licenseCheckedOut$: Observable<boolean>;
  sessionAcquired$: Observable<boolean>;

  constructor(authFacade: AuthFacade, licenseFacade: LicenseFacade) {
    super();
    this.sessionAcquired$ = authFacade.sessionAcquired$;
    this.licenseCheckedOut$ = licenseFacade.licenseCheckedOut$;
  }
}
