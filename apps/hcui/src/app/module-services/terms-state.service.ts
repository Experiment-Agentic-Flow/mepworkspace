import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/terms-of-service/data-access';
import { Observable } from 'rxjs';
import { LicenseFacade, AuthFacade, CustomerFacade } from '@hcworkspace/persist';

@Injectable({
  providedIn: 'root'
})
export class TermsStateService extends StateService {
  featureTerms$: Observable<boolean>;
  sku$: Observable<string>;

  constructor(
    private licenseFacade: LicenseFacade,
    private authFacade: AuthFacade,
    private customerFacade: CustomerFacade
  ) {
    super();
    this.featureTerms$ = this.licenseFacade.featureTerms$;
    this.sku$ = this.customerFacade.sku$;
  }

  logout() {
    this.authFacade.logout();
  }
}
