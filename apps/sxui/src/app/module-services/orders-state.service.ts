import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/sxui/orders/feature';
import { Injectable } from '@angular/core';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class OrdersStateService extends StateService {
  selectedCustomer$: Observable<Customer>;
  sessionToken$: Observable<SessionToken>;
  selectedProject$: Observable<ProjectResponse>;
  isSendToERPEnabled$: Observable<boolean>;
  constructor(
    private projectsFacade: ProjectsFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade
  ) {
    super();
    this.selectedProject$ = this.projectsFacade.selectedProject$;
    this.selectedCustomer$ = this.customerFacade.selectedCustomer$;
    this.sessionToken$ = this.mepAuthenticateFacade.sessionToken$;
    this.isSendToERPEnabled$= this.licenseFacade.featureFlagData$.pipe(map((data) => data.SX_DEV_SendERP));
  }
}
