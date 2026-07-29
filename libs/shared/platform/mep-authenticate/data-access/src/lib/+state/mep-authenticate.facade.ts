import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { take } from 'rxjs/operators';
import { SessionToken } from '../models/session-token.model';
import {
  AuthenticatedLogin,
  Authorize,
  ClearSession,
  DeleteSession,
  GetSession,
  Login,
  Logout,
  SetToken,
  UpdateAccessToken,
} from './mep-authenticate.actions';
import { MepAuthenticateState } from './mep-authenticate.reducer';
import { mepAuthenticateQuery } from './mep-authenticate.selectors';
import { Actions, ofType } from '@ngrx/effects';
import * as MepAuthenticateActions from './mep-authenticate.actions';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class MepAuthenticateFacade {
  isAuthenticated$ = this.store.select(mepAuthenticateQuery.getAuthenticated);
  hasIdToken$ = this.store.select(mepAuthenticateQuery.hasIdToken);
  userName$ = this.store.select(mepAuthenticateQuery.getUserName);
  userEmail$ = this.store.select(mepAuthenticateQuery.getUserEmail);
  userEmail = this.store.selectSignal(mepAuthenticateQuery.getUserEmail);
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
  tokenRefreshSuccess$: Observable<void>;

  constructor(
    private store: Store<{ auth: MepAuthenticateState }>,
    private actions$: Actions
  ) {
    this.tokenRefreshSuccess$ = this.actions$.pipe(
      ofType(MepAuthenticateActions.MepAuthenticateActionTypes.TokenRefreshSuccess)
    );
  }

  logout(logoutUrl: string = 'logout') {
    this.store.dispatch(new Logout(logoutUrl));
  }

  getSession() {
    this.store.dispatch(new GetSession());
  }

  clearSession() {
    this.store.dispatch(new ClearSession());
  }

  deleteSession() {
    this.store.dispatch(new DeleteSession());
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
    this.sessionToken$
      .pipe(take(1))
      .subscribe((sessionToken) => this.store.dispatch(new AuthenticatedLogin(sessionToken)));
  }
}
