import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { UserProfile } from '../models/user-profile.model';
import { LoginOrchestrationFacade } from '../+state/login-orchestration/login-orchestration.facade';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as env from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LoginOrchestrationStateService {
  userProfile$: Observable<UserProfile>;
  isAuthenticated$: Observable<boolean>;
  tradeServiceLink: string;

  constructor(
    private loginFacade: LoginOrchestrationFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade
  ) {
    this.userProfile$ = this.loginFacade.userProfile$;
    this.isAuthenticated$ = this.mepAuthenticationFacade.isAuthenticated$;
    this.tradeServiceLink = env.environment.tradeServiceLink;
  }
}