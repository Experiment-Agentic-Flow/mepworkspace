import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import { SessionToken } from "../../authenticate/model/sessionToken.model";
import { AuthState } from "./reducers/auth.reducer";
import { tap, take } from "rxjs/operators";
import { Logout, GetSession, ClearSession, SaveMcaaDetails } from "./actions/actions";
import { authQuery } from "./auth.selectors";
import { McaaAuthDetails } from "@hcworkspace/persist";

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
  // manage the New User's Database of systems, materials, and items.
  isTrimbleAdmin$ = this.store.select(authQuery.isTrimbleAdmin);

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

  saveMcaaAuthDetails(mcaaToken: string) {
    let mcaaAuthDetails: McaaAuthDetails = {
      mcaaToken: mcaaToken,
      mcaaLinkDate: new Date(),
      mcaaTokenExpired: false
    }
    this.store.dispatch(new SaveMcaaDetails(mcaaAuthDetails));
  }

  expireMcaaAuthToken() {
    this.mcaaAuthDetails$.pipe(
      take(1)
      ).subscribe(mcaaDetails => {
        mcaaDetails = { ...mcaaDetails };
        mcaaDetails.mcaaTokenExpired = true;
        this.store.dispatch(new SaveMcaaDetails(mcaaDetails));
      });
  }

  constructor(private store: Store<{ auth: AuthState }>) { }
}