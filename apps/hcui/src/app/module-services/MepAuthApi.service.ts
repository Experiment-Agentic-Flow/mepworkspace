import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MepAuthApi } from '@hcworkspace/mepauthenticate';
import { McaaAuthDetails } from '@hcworkspace/data-models/estimate-models';
import { AuthFacade } from '@hcworkspace/persist';

@Injectable({ providedIn: 'root' })
export class MepAuthApiService extends MepAuthApi {
  validAuthentication$: Observable<boolean>;
  token$: Observable<string>;

  constructor(private authFacade: AuthFacade) {
    super();
    this.token$ = authFacade.token$;
    this.validAuthentication$ = authFacade.validAuthentication$;
  }

  authenticateMcaaToken(mcaaAuthDetails: McaaAuthDetails, authenticationCheck: boolean) {
    this.authFacade.authenticateMcaaToken(mcaaAuthDetails, authenticationCheck);
  }

  logout() {
    this.authFacade.logout();
  }

  loginViaTpass(code: string, productId: string) {
    this.authFacade.loginViaTpass(code, productId);
  }
}
