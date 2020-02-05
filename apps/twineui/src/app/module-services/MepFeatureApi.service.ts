import { Injectable } from "@angular/core";
import { Observable } from 'rxjs';
import { AuthFacade } from "@hcworkspace/persist";
import { MepFeatureApi } from "@hcworkspace/mepfeature";

@Injectable({ providedIn: 'root' })
export class MepFeatureApiService extends MepFeatureApi {
  sessionAcquired$: Observable<boolean>;
  region$: Observable<string>;

  constructor(authFacade: AuthFacade) {
    super();
    this.sessionAcquired$ = authFacade.sessionAcquired$;
  }
}
