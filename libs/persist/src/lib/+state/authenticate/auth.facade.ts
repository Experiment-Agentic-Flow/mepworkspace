import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import { AuthState } from "./reducers/auth.reducer";
import { tap, take } from "rxjs/operators";
import { Logout, GetSession, ClearSession, SetToken, AuthenticateMcaaToken } from "./actions/actions";
import { authQuery } from "./auth.selectors";
import { SessionToken, McaaAuthDetails } from "@hcworkspace/mepauthenticate";

@Injectable({
  providedIn: 'root'
})
export class AuthFacade {
  isAuthenticated$ = this.store.select(authQuery.getAuthenticated);
  // userName$: Observable<string>= this.store.select(authQuery.getSessionToken).pipe(
  //     filter(Boolean),
  //     map((sessionToken: SessionToken) => sessionToken.name)
  // );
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

  logout() {
    this.store.select(authQuery.getSessionToken).pipe(
      take(1),
      tap((sessionToken: SessionToken) => this.store.dispatch(new Logout(sessionToken.uuid))),
    ).subscribe();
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
    
    
    

  authenticateMcaaToken(mcaaAuthDetails: McaaAuthDetails, authenticationCheck: boolean) {
    this.store.select(authQuery.getMcaaAuthDetails).pipe(
      take(1),
    ).subscribe((existingMcaaAuthDetails: McaaAuthDetails) => {
      this.store.dispatch(new AuthenticateMcaaToken(mcaaAuthDetails, authenticationCheck, existingMcaaAuthDetails));
    });
  }

  constructor(private store: Store<{ auth: AuthState }>) { }
}