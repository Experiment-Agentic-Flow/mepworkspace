import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/application/login-orchestration/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';

@Injectable({ providedIn: 'root' })
export class LoginOrchestrationStateService extends StateService {
  customer$: Observable<Customer>;
  applicationSettings$: Observable<any>;
  license$: Observable<any>;

  constructor(
    private customerFacade: CustomerFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private licenseFacade: LicenseFacade
  ) {
    super();
    this.customer$ = this.customerFacade.customer$;
    this.applicationSettings$ = this.appSettingsFacade.applicationSettings$;
    this.license$ = this.licenseFacade.license$;
  }
}
