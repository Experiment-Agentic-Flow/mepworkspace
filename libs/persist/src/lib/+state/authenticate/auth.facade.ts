import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import { SessionToken } from "../../authenticate/model/sessionToken.model";
import { AuthState } from "./reducers/auth.reducer";
import { tap, take, filter, map } from "rxjs/operators";
import { Logout, GetSession } from "./actions/actions";
import { authQuery } from "./auth.selectors";
import { Observable } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class AuthFacade {
    isAuthenticated$ = this.store.select(authQuery.getAuthenticated);
    userName$: Observable<string>= this.store.select(authQuery.getSessionToken).pipe(
        filter(Boolean),
        map((sessionToken: SessionToken) => sessionToken.name)
    );
    userId$ = this.store.select(authQuery.getUserId);
    token$ = this.store.select(authQuery.getAccessToken);

    sessionAcquired$ = this.store.select(authQuery.sessionAcquired);
    // this role -- theron-admin -- is used to control access to the Items menu so that only users with this role can
    // manage the New User's Database of systems, materials, and items.
    isTrimbleAdmin$ = this.store.select(authQuery.isTrimbleAdmin);

    logout() {
        this.store.select(authQuery.getSessionToken).pipe(
            take(1),
            tap((sessionToken: SessionToken) => this.store.dispatch(new Logout(sessionToken.uuid))),
        ).subscribe();
    }

    getSession() {
        this.store.dispatch(new GetSession());
    }
    

    constructor(private store: Store<{ auth: AuthState }>) { }
}
