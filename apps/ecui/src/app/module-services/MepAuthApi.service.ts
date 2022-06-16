import { Injectable } from "@angular/core";
import { Observable } from 'rxjs';
import { MepAuthApi } from "@hcworkspace/ecui/mepauthenticate";
import { AuthFacade, SessionToken } from "@hcworkspace/ecui/twine-persist";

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

  logout() {
    this.authFacade.logout();
  }

  authenticatedLogin(){
    this.authFacade.authenticatedLogin();
  }
}
