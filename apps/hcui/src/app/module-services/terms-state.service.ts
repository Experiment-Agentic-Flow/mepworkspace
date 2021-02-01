import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/terms-of-service/data-access';
import { Observable } from 'rxjs';
import { CustomerFacade } from '@hcworkspace/persist';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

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
