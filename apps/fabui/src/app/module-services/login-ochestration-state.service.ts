import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Injectable, inject } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { StateService } from '@hcworkspace/shared/application/login-orchestration/data-access';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LoginOrchestrationStateService extends StateService {
  private readonly customerFacade = inject(CustomerFacade);
  private readonly appSettingsFacade = inject(ApplicationSettingsFacade);
  private readonly licenseFacade = inject(LicenseFacade);

  subscriptionIdSKU$ = of('corsaSku');
  customer$ = this.customerFacade.customer$;
  applicationSettings$ = this.appSettingsFacade.applicationSettings$;
  license$ = this.licenseFacade.license$;
}
