import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { StateService } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TermsStateService extends StateService {
  sku$: Observable<string>;
  validAuthentication$: Observable<boolean>;

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade
  ) {
    super();
    this.sku$ = this.customerFacade.sku$;
    this.validAuthentication$ = this.mepAuthenticateFacade.validAuthentication$;
  }

  logout() {
    this.mepAuthenticateFacade.logout();
  }
}
