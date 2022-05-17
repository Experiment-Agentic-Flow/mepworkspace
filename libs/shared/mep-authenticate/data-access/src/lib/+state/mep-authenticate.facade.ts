import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { tap, take } from 'rxjs/operators';
import { SessionToken } from '../models/session-token.model';
import { Logout, GetSession, ClearSession, SetToken, ClearToken, Login, Authorize, AuthenticatedLogin, UpdateAccessToken, LogoutStart } from './mep-authenticate.actions';
import { MepAuthenticateState } from './mep-authenticate.reducer';
import { mepAuthenticateQuery } from './mep-authenticate.selectors';

@Injectable({
  providedIn: 'root',
})
export class MepAuthenticateFacade {
  isAuthenticated$ = this.store.select(mepAuthenticateQuery.getAuthenticated);
  hasIdToken$ = this.store.select(mepAuthenticateQuery.hasIdToken);
  userName$ = this.store.select(mepAuthenticateQuery.getUserName);
  userEmail$ = this.store.select(mepAuthenticateQuery.getUserEmail);
  userId$ = this.store.select(mepAuthenticateQuery.getUserId);
  token$ = this.store.select(mepAuthenticateQuery.getAccessToken);
  sessionToken$ = this.store.select(mepAuthenticateQuery.getSessionToken);
  sessionAcquired$ = this.store.select(mepAuthenticateQuery.sessionAcquired);
  // this role -- theron-admin -- is used to control access to the Items menu so that only users with this role can
  // manage the New User's Database of systems, picklists, and items.
  isTrimbleAdmin$ = this.store.select(mepAuthenticateQuery.isTrimbleAdmin);
  isLogRocketEnabled$ = this.store.select(mepAuthenticateQuery.isLogRocketEnabled);

  expiration$ = this.store.select(mepAuthenticateQuery.expiration);
  validAuthentication$ = this.store.select(mepAuthenticateQuery.validAuthentication);

  constructor(private store: Store<{ auth: MepAuthenticateState }>) { }

  logoutStart() {
    this.store.dispatch(new LogoutStart());
  }

  logout(){
    this.store
      .select(mepAuthenticateQuery.getSessionToken)
      .pipe(
        take(1),
        tap((sessionToken: SessionToken) => this.store.dispatch(new Logout(sessionToken.uuid)))
      )
      .subscribe();
  }

  getSession() {
    this.store.dispatch(new GetSession());
  }

  clearToken() {
    this.store.dispatch(new ClearToken());
  }

  clearSession() {
    this.store.dispatch(new ClearSession());
  }

  setToken(sessionToken: SessionToken) {
    this.store.dispatch(new SetToken(sessionToken));
  }

  authorize(accessToken: string) {
    this.store.dispatch(new Authorize(accessToken));
  }

  updateAccessToken(accessToken: string) {
    this.store.dispatch(new UpdateAccessToken(accessToken));
  }

  login(code: string, productId: string) {
    this.store.dispatch(new Login(code, productId));
  }

  authenticatedLogin() {
    this.sessionToken$.pipe(take(1)).
      subscribe(sessionToken => this.store.dispatch(new AuthenticatedLogin(sessionToken)));
  }
}
