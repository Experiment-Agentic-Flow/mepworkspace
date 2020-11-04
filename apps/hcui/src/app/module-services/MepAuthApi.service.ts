import { Injectable } from "@angular/core";
import { Observable } from 'rxjs';
import { MepAuthApi } from "@hcworkspace/mepauthenticate";
import { McaaAuthDetails, SessionToken } from "@hcworkspace/data-models/estimate-models";
import { AuthFacade } from "@hcworkspace/persist";
import { Router } from "@angular/router";

@Injectable({ providedIn: 'root' })
export class MepAuthApiService extends MepAuthApi {

  validAuthentication$: Observable<boolean>;
  token$: Observable<string>;

  constructor(private authFacade: AuthFacade, private router: Router) {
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

  navigateToCustomer() {
    this.authFacade.navigateToCustomer();
  }

  loginViaTpass(code: string, productId: string) {
    this.authFacade.loginViaTpass(code, productId);
  }
}
