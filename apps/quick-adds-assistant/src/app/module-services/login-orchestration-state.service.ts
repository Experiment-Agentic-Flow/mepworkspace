import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { StateService } from '@hcworkspace/shared/application/login-orchestration/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { Observable, of } from 'rxjs';


@Injectable({ providedIn: 'root' })
export class LoginOrchestrationStateService extends StateService {
  customer$: Observable<Customer>;
  applicationSettings$: Observable<ApplicationSettings>;

  license$: Observable<TrimbleLicense>;
  subscriptionIdSKU$: Observable<string>;

  constructor(
    private customerFacade: CustomerFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private licenseFacade: LicenseFacade
  ) {
    super();
    this.customer$ = this.customerFacade.customer$;
    this.applicationSettings$ = this.appSettingsFacade.applicationSettings$;
    this.license$ = this.licenseFacade.license$;
    this.subscriptionIdSKU$ = of('quickaddsassistantSku');
  }
}
