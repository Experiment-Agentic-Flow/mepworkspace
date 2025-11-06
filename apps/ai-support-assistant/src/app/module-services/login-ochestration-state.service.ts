import { Injectable, signal, WritableSignal } from '@angular/core';
import { Observable, of } from 'rxjs';

import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as env from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LoginOrchestrationStateService {

  isAuthenticated$: Observable<boolean>;
  sessionToken$: Observable<SessionToken>;
  agentName: WritableSignal<string>;

  constructor(
    private mepAuthenticationFacade: MepAuthenticateFacade
  ) {
    this.sessionToken$ = this.mepAuthenticationFacade.sessionToken$;
    this.isAuthenticated$ = this.mepAuthenticationFacade.isAuthenticated$;
    this.agentName = signal('');
  }

}