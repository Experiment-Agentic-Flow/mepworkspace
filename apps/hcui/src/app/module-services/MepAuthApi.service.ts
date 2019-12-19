import { Injectable } from "@angular/core";
import { Observable } from 'rxjs';
import { AuthFacade } from "@hcworkspace/persist";
import { MepAuthApi, SessionToken, McaaAuthDetails } from "@hcworkspace/mepauthenticate";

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

}