import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import { SessionToken } from "@hcworkspace/persist";

@Injectable()
export class AuthFacade {
    userId$ = this.store.select(state => state.auth.token.uuid);

    constructor(private store: Store<{ auth: { token: SessionToken } }>) {}
}