import { Injectable } from '@angular/core';
import { TermsPartialState } from './terms-of-service.reducer';
import { Store } from '@ngrx/store';
import * as TermsActions from './terms-of-service.actions';
import { termsQuery } from './terms-of-service.selectors';

@Injectable({ providedIn: 'root' })
export class TermsOfServiceFacade {
  termsDownloadUrl$ = this.store.select(termsQuery.getTermsDownloadUrl);
  isTermsLoaded$ = this.store.select(termsQuery.isTermsLoaded);

  constructor(private store: Store<TermsPartialState>) {}

  getTermsOfService(sku: string) {
    this.store.dispatch(TermsActions.getTermsOfServiceUrl(sku));
  }
}
