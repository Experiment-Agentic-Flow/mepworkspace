import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/login-orchestration/data-access';
import { Observable } from 'rxjs';
// import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/ecui/application-settings';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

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
    this.applicationSettings$ = this.appSettingsFacade.userAppData$;
    this.license$ = this.licenseFacade.license$;
  }
}
