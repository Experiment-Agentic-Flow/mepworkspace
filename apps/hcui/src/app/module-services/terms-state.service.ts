import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/terms-of-service/data-access';
import { Observable } from 'rxjs';
import { AuthFacade, CustomerFacade } from '@hcworkspace/persist';

@Injectable({
  providedIn: 'root'
})
export class TermsStateService extends StateService {
  sku$: Observable<string>;
  validAuthentication$: Observable<boolean>;

  constructor(
    private authFacade: AuthFacade,
    private customerFacade: CustomerFacade
  ) {
    super();
    this.sku$ = this.customerFacade.sku$;
    this.validAuthentication$ = this.authFacade.validAuthentication$;
  }

  logout() {
    this.authFacade.logout();
  }
}
