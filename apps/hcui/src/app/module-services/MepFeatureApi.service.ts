import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthFacade } from '@hcworkspace/persist';
import { MepFeatureApi, MepFeatureService } from '@hcworkspace/mepfeature';
import { CustomerFacade } from '@hcworkspace/persist';

@Injectable({ providedIn: 'root' })
export class MepFeatureApiService extends MepFeatureApi {
  sessionAcquired$: Observable<boolean>;
  region$: Observable<string>;

  constructor(authFacade: AuthFacade, customerFacade: CustomerFacade, private mepFeatureService: MepFeatureService) {
    super();
    this.sessionAcquired$ = authFacade.sessionAcquired$;
    this.region$ = customerFacade.region$;
  }

  fetchFeatureFlags() {
    return this.mepFeatureService.fetchFeatureFlags();
  }
}
