import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthFacade } from '@hcworkspace/persist';
import { MepFeatureApi } from '@hcworkspace/mepfeature';
import { CustomerFacade } from '@hcworkspace/persist';

@Injectable({ providedIn: 'root' })
export class MepFeatureApiService extends MepFeatureApi {
  sessionAcquired$: Observable<boolean>;
  region$: Observable<string>;

  constructor(private authFacade: AuthFacade, customerFacade: CustomerFacade) {
    super();
    this.sessionAcquired$ = authFacade.sessionAcquired$;
    this.region$ = customerFacade.region$;
  }

  logout() {
    this.authFacade.logout();
  }
}
