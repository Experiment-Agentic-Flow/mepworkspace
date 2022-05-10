import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { tap, take, throttleTime, debounceTime, delay } from 'rxjs/operators';
import { AuthState } from '../../models/authstate.model';
import { SessionToken } from '../../models/sessionToken.model';
import { Logout, GetSession, ClearSession, SetToken, AuthenticatedLogin } from './actions/actions';
import { authQuery } from './auth.selectors';

@Injectable({
  providedIn: 'root',
})
export class AuthFacade {
  isAuthenticated$ = this.store.select(authQuery.getAuthenticated);
  userName$ = this.store.select(authQuery.getUserName);
  userEmail$ = this.store.select(authQuery.getUserEmail);
  userId$ = this.store.select(authQuery.getUserId);
  token$ = this.store.select(authQuery.getAccessToken);
  sessionToken$ = this.store.select(authQuery.getSessionToken);
  sessionAcquired$ = this.store.select(authQuery.sessionAcquired);
  // this role -- theron-admin -- is used to control access to the Items menu so that only users with this role can
  // manage the New User's Database of systems, picklists, and items.
  isTrimbleAdmin$ = this.store.select(authQuery.isTrimbleAdmin);
  isLogRocketEnabled$ = this.store.select(authQuery.isLogRocketEnabled);

  expiration$ = this.store.select(authQuery.expiration);
  validAuthentication$ = this.store.select(authQuery.validAuthentication);

  logout() {
    this.store
      .select(authQuery.getSessionToken)
      .pipe(
        take(1),
        tap((sessionToken: SessionToken) => this.store.dispatch(new Logout(sessionToken.uuid)))
      )
      .subscribe();
  }

  getSession() {
    this.store.dispatch(new GetSession());
  }

  clearSession() {
    this.store.dispatch(new ClearSession());
  }

  setToken(sessionToken: SessionToken) {
    this.store.dispatch(new SetToken(sessionToken));
  }
  authenticatedLogin() {
    this.sessionToken$
      .pipe(take(1))
      .subscribe((sessionToken) => this.store.dispatch(new AuthenticatedLogin(sessionToken)));
  }
  constructor(private store: Store<{ auth: AuthState }>) {}
}
