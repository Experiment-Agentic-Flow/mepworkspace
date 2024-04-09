import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/application/login-orchestration/data-access';
import { Observable, of } from 'rxjs';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LoginOrchestrationStateService extends StateService {
  customer$: Observable<any>;
  applicationSettings$ = of({ region: null, industry: null });
  license$: Observable<any>;
  applicationId$: Observable<string>;

  constructor(private customerFacade: CustomerFacade, private licenseFacade: LicenseFacade) {
    super();
    this.customer$ = this.customerFacade.customer$;
    this.license$ = this.licenseFacade.license$;
    this.applicationId$ = of(environment.applicationId);
  }
}
