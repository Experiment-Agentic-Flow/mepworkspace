import { Injectable } from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { Store } from '@ngrx/store';
import { MepAuthenticateFacade } from '../+state/mep-authenticate.facade';
import { mepAuthenticateQuery } from '../+state/mep-authenticate.selectors';

/**
 * Implements the AuthenticateApi interface that provides access to authenticate related state and operations
 */
@Injectable({
  providedIn: 'root',
})
export class AuthenticateApiService implements AuthenticateApi {
  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private store: Store
  ) {}

  userId$ = this.store.select(mepAuthenticateQuery.getUserId);
  userId = this.store.selectSignal(mepAuthenticateQuery.getUserId);
  accessToken$ = this.store.select(mepAuthenticateQuery.getAccessToken);
  accessToken = this.store.selectSignal(mepAuthenticateQuery.getAccessToken);
  userName$ = this.store.select(mepAuthenticateQuery.getUserName);
  userName = this.store.selectSignal(mepAuthenticateQuery.getUserName);
  hasIdToken$ = this.store.select(mepAuthenticateQuery.hasIdToken);
  validAuthentication$ = this.mepAuthenticateFacade.validAuthentication$;
  hasIdToken = this.store.selectSignal(mepAuthenticateQuery.hasIdToken);
  sessionToken$ = this.store.select(mepAuthenticateQuery.getSessionToken);
  sessionToken = this.store.selectSignal(mepAuthenticateQuery.getSessionToken);
  userEmail = this.mepAuthenticateFacade.userEmail;
  isAuthenticated$ = this.store.select(mepAuthenticateQuery.getAuthenticated);
  tokenRefreshSuccess$ = this.mepAuthenticateFacade.tokenRefreshSuccess$;

  deleteSession() {
    this.mepAuthenticateFacade.deleteSession();
  }

  logout(logoutUrl?: string) {
    this.mepAuthenticateFacade.logout(logoutUrl);
  }
}
