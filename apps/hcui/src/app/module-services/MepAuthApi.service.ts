import { Injectable } from "@angular/core";
import { Observable } from 'rxjs';
import { MepAuthApi } from "@hcworkspace/mepauthenticate";
import { McaaAuthDetails, SessionToken } from "@hcworkspace/data-models/estimate-models";
import { AuthFacade } from "@hcworkspace/persist";

@Injectable({ providedIn: 'root' })
export class MepAuthApiService extends MepAuthApi {

  validAuthentication$: Observable<boolean>;
  token$: Observable<string>;

  constructor(private authFacade: AuthFacade) {
    super();
    this.token$ = authFacade.token$;
    this.validAuthentication$ = authFacade.validAuthentication$;
  }

  setToken(sessionToken: SessionToken) {
    this.authFacade.setToken(sessionToken);
  }

  authenticateMcaaToken(mcaaAuthDetails: McaaAuthDetails, authenticationCheck: boolean) {
    this.authFacade.authenticateMcaaToken(mcaaAuthDetails, authenticationCheck);
  }

  logout() {
    this.authFacade.logout();
  }
}
