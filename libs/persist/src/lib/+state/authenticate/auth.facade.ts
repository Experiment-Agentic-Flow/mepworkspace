import { Injectable, OnDestroy } from "@angular/core";
import { Store } from "@ngrx/store";
import { tap, take, takeWhile } from "rxjs/operators";
import { Logout, GetSession, ClearSession, SetToken, AuthenticateMcaaToken, ClearToken, NavigateToCustomer, LoginViaTpass } from "./actions/actions";
import { authQuery } from "./auth.selectors";
import { AuthState, SessionToken, McaaAuthDetails } from "@hcworkspace/data-models/estimate-models";

@Injectable({
  providedIn: 'root'
})
export class AuthFacade implements OnDestroy {
  alive = true;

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
  mcaaAuthDetails$ = this.store.select(authQuery.getMcaaAuthDetails);
  existingMcaaAuthDetails: McaaAuthDetails;

  logout() {
    this.store.select(authQuery.getSessionToken).pipe(
      take(1),
      tap((sessionToken: SessionToken) => this.store.dispatch(new Logout(sessionToken.uuid))),
    ).subscribe();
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

  navigateToCustomer() {
    this.store.dispatch(new NavigateToCustomer());
  }

  loginViaTpass(code: string, productId: string) {
    this.store.dispatch(new LoginViaTpass(code, productId));
  }

  authenticateMcaaToken(mcaaAuthDetails: McaaAuthDetails, authenticationCheck: boolean) {
    this.store.dispatch(new AuthenticateMcaaToken(mcaaAuthDetails, authenticationCheck, this.existingMcaaAuthDetails));
  }

  constructor(private store: Store<{ auth: AuthState }>) {
    this.mcaaAuthDetails$
      .pipe(takeWhile(() => this.alive))
      .subscribe((existingMcaaAuthDetails: McaaAuthDetails) => {
        this.existingMcaaAuthDetails = existingMcaaAuthDetails;
      });
  }

  ngOnDestroy(): void {
    this.alive = false;
  }

}
