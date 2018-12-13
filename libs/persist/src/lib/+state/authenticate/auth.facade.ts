import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import { SessionToken } from "../../authenticate/model/sessionToken.model";

@Injectable({
    providedIn: 'root'
})
export class AuthFacade {
    userId$ = this.store.select(state => state.auth.token.uuid);

    // this role -- theron-admin -- is used to control access to the Items menu so that only users with this role can 
    // manage the New User's Database of systems, materials, and items.
    isTrimbleAdmin$ = this.store.select( state => {
        if (state.auth.token !== null && state.auth.token.roles.findIndex( x => x === 'theron-admin') !== -1) {
            return true;
        }
        return false;
    });

    constructor(private store: Store<{ auth: { token: SessionToken } }>) { }
}