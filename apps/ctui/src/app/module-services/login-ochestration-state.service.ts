import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/login-orchestration/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';

@Injectable({ providedIn: 'root' })
export class LoginOrchestrationStateService extends StateService {
  customer$: Observable<any>;
  applicationSettings$: Observable<any>;
  license$:  Observable<any>;

  constructor(private customerFacade: CustomerFacade, private appSettingsFacade: ApplicationSettingsFacade, private licenseFacade: LicenseFacade) {
    super();
    this.customer$ = this.customerFacade.customer$;
    this.applicationSettings$ = this.appSettingsFacade.applicationSettings$;
    this.license$ = this.licenseFacade.license$;
  }
}
