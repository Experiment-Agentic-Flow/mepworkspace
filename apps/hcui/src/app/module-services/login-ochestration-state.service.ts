import { CustomerFacade, LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';

import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { StateService } from '@hcworkspace/shared/login-orchestration/data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LoginOrchestrationStateService extends StateService {
  customer$: Observable<any>;
  applicationSettings$: Observable<any>;
  license$: Observable<any>;

  constructor(
    private customerFacade: CustomerFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private licenseFacade: LicenseFacade
  ) {
    super();
    this.customer$ = this.customerFacade.customer$;
    this.applicationSettings$ = this.appSettingsFacade.companySettings$;
    this.license$ = this.licenseFacade.license$;
  }
}
