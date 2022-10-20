import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/login-orchestration/data-access';
import { Observable, of } from 'rxjs';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class LoginOrchestrationStateService extends StateService {
  customer$: Observable<any>;
  applicationSettings$ = of({ region: null, industry: null });

  license$: Observable<any>;

  constructor(
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade
  ) {
    super();
    this.customer$ = this.customerFacade.customer$;
    this.license$ = this.licenseFacade.license$;
  }
}
