import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromGuestTerms from './guest-terms.reducer';
import { Actions } from '@ngrx/effects';
import * as GuestTermsActions from './guest-terms.actions';
import { guestTermsQuery } from './guest-terms.selectors';

@Injectable()
export class Vendorweb3dGuestTermsFacade {
  acceptedGuestTerms$ = this.store.select(guestTermsQuery.selectAcceptedGuestTermsData);
  constructor(
    protected store: Store<fromGuestTerms.GuestTermsPartialState>,
    protected actions$: Actions
  ) {}

  setGuestTerms(value: boolean): void {
    this.store.dispatch(GuestTermsActions.setGuestTerms({ value }));
  }
}
