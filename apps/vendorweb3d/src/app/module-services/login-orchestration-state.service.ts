import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { StateService } from '@hcworkspace/shared/application/login-orchestration/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { Observable, of } from 'rxjs';
import { UserAccessLevelFacade  } from '@hcworkspace/vendorweb3d/shared/data-access';

@Injectable({ providedIn: 'root' })
export class LoginOrchestrationStateService extends StateService {
  customer$: Observable<Customer>;
  applicationSettings$: Observable<ApplicationSettings>;

  license$: Observable<TrimbleLicense>;
  subscriptionIdSKU$: Observable<string>;

  hasUnlicensedTIDAccess$: Observable<boolean>;
  hasExtendedAccess$: Observable<boolean>;
  isAuthenticated$: Observable<boolean>;

  constructor(
    private customerFacade: CustomerFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private licenseFacade: LicenseFacade,
    private userAccessLevelFacade: UserAccessLevelFacade 
  ) {
    super();
    this.customer$ = this.customerFacade.customer$;
    this.applicationSettings$ = this.appSettingsFacade.applicationSettings$;
    this.license$ = this.licenseFacade.license$;
    this.subscriptionIdSKU$ = of('vendorweb3dSku');

    this.hasUnlicensedTIDAccess$ = this.userAccessLevelFacade.hasUnlicensedTIDAccess$;
    this.hasExtendedAccess$ = this.userAccessLevelFacade.hasExtendedAccess$;
    this.isAuthenticated$ = this.userAccessLevelFacade.isAuthenticated$;
  } 
}
