import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { McaaPartialState } from './mcaa.reducer';
import * as McaaActions from './mcaa.actions';
import { mcaaQuery } from './mcaa.selectors';
import { McaaAuthDetails } from '../models/mcaa-auth-details.model';
import { take } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class McaaFacade {
    mcaaAuthDetails$ = this.store.select(mcaaQuery.getMcaaAuthDetails);

    constructor(private store: Store<McaaPartialState>) { }

    authenticateMcaaToken(mcaaAuthDetails: McaaAuthDetails, authenticationCheck: boolean) {
        this.mcaaAuthDetails$.pipe(take(1)).subscribe(existingMcaaAuthDetails => {
            this.authenticateMcaaTokenWithExistingDetails(mcaaAuthDetails, existingMcaaAuthDetails, authenticationCheck);
        })
    }

    authenticateMcaaTokenWithExistingDetails(mcaaAuthDetails: McaaAuthDetails, existingMcaaAuthDetails: McaaAuthDetails, authenticationCheck: boolean) {
        this.store.dispatch(McaaActions.authenticateMcaaToken(
            {
                mcaaAuthDetails,
                isAtLogonCheck: authenticationCheck,
                existingMcaaAuthDetails
            }));
    }

    clearMcaaToken() {
        this.store.dispatch(McaaActions.clearMcaaToken());
    }
}
