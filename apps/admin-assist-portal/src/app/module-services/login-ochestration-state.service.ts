import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { UserProfile } from '../models/admin-assist-service/responses/user-profile.model';
import { LoginOrchestrationFacade } from '../+state/login-orchestration/login-orchestration.facade';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as env from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LoginOrchestrationStateService {
  userProfile$: Observable<UserProfile>;
  isAuthenticated$: Observable<boolean>;
  validAuthentication$: Observable<boolean>;
  sessionToken$: Observable<SessionToken>;
  tradeServiceUrl: string;
  myProfileUrl: string;

  constructor(
    private loginFacade: LoginOrchestrationFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade
  ) {
    this.userProfile$ = this.loginFacade.userProfile$;
    this.sessionToken$ = this.mepAuthenticationFacade.sessionToken$;
    this.isAuthenticated$ = this.mepAuthenticationFacade.isAuthenticated$;
    this.validAuthentication$ = this.mepAuthenticationFacade.validAuthentication$;
    this.tradeServiceUrl = env.environment.tradeServiceUrl;
    this.myProfileUrl = env.environment.myProfileUrl;
  }

  logout(logoutUrl: string) {
    this.mepAuthenticationFacade.logout(logoutUrl);
  }
}