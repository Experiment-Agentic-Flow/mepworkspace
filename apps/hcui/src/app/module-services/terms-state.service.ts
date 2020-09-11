import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/terms-of-service/data-access';
import { Observable } from 'rxjs';
import { LicenseFacade, AuthFacade } from '@hcworkspace/persist';

@Injectable({
  providedIn: 'root'
})
export class TermsStateService extends StateService {
  featureTerms$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade, private authFacade: AuthFacade) {
    super();
    this.featureTerms$ = this.licenseFacade.featureTerms$;
  }

  logout() {
    this.authFacade.logout();
  }
}
