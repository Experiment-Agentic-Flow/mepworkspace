import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { AcceptedTerms } from '../models/accepted-terms.model';
import * as TermsActions from './terms-of-service.actions';
import { TermsPartialState } from './terms-of-service.reducer';
import { termsQuery } from './terms-of-service.selectors';

@Injectable({ providedIn: 'root' })
export class TermsOfServiceFacade {
  termsDownloadUrl$ = this.store.select(termsQuery.getTermsDownloadUrl);
  isTermsLoaded$ = this.store.select(termsQuery.isTermsLoaded);
  termsOfService$ = this.store.select(termsQuery.getTermsOfService);
  isTermsAccepted$ = this.store.select(termsQuery.getTermsAcceptedStatus);

  constructor(private store: Store<TermsPartialState>) {}

  getTermsOfService(sku: string, getByTag: boolean) {
    this.store.dispatch(TermsActions.getTermsOfService(sku, getByTag));
  }

  acceptTermsOfService(acceptedTerms: AcceptedTerms) {
    this.store.dispatch(TermsActions.acceptTermsOfService(acceptedTerms));
  }

  getAcceptanceTermsStatus(sku: string, getByTag: boolean) {
    this.store.dispatch(TermsActions.getAcceptanceTermsStatus(sku, getByTag));
  }
}
