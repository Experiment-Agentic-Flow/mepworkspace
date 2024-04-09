import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { StateService } from '@hcworkspace/shared/application/login-orchestration/data-access';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LoginOrchestrationStateService extends StateService {
  applicationId$: Observable<string>;
  customer$: Observable<Customer>;
  applicationSettings$: Observable<any>;
  license$: Observable<any>;
  clearLocalStorage$: Observable<boolean>;

  constructor(
    private customerFacade: CustomerFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private licenseFacade: LicenseFacade
  ) {
    super();
    this.customer$ = this.customerFacade.customer$;
    this.applicationSettings$ = this.appSettingsFacade.applicationSettings$;
    this.license$ = this.licenseFacade.license$;
    this.clearLocalStorage$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_HCUI_ClearLocalStorage)
    );
     this.applicationId$ = of(environment.applicationId);
  }
}
