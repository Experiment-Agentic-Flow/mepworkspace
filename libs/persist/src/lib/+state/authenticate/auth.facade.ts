import { Injectable } from "@angular/core";
import { Store, select } from "@ngrx/store";
import { SessionToken } from "../../authenticate/model/sessionToken.model";
import { AuthState } from "./reducers/auth.reducer";
import { tap, take, filter, mapTo, map } from "rxjs/operators";
import { Logout, SetSelectedCustomer } from "./actions/actions";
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
    userId$ = this.store.select(state => state.auth.token.uuid);

    // this role -- theron-admin -- is used to control access to the Items menu so that only users with this role can 
    // manage the New User's Database of systems, materials, and items.
    isTrimbleAdmin$ = this.store.select(state => {
        if (state.auth.token !== null && state.auth.token.roles.findIndex( x => x === 'theron-admin') !== -1) {
            return true;
        }
        return false;
    });

    // selectedCustomer$ = this.store.select(authQuery.getCustomerName);

    logout() {
        this.store.select(authQuery.getSessionToken).pipe(
            take(1),
            tap((sessionToken: SessionToken) => this.store.dispatch(new Logout(sessionToken.uuid))),
        ).subscribe();
    }

    // setCustomer(customerName: string) {
    //     this.store.dispatch(new SetSelectedCustomer(customerName) );
    // }

    constructor(private store: Store<{ auth: AuthState }>) { }
}