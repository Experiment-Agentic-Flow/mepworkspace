import { Injectable } from "@angular/core";
import { SessionToken } from "../model/sessionToken.model";
import { Store } from "@ngrx/store";

@Injectable()
export class AuthFacade {
    userId$ = this.store.select(state => state.auth.token.uuid);

    constructor(private store: Store<{ auth: { token: SessionToken } }>) {}
}