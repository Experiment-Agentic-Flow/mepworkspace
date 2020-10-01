import { Injectable } from '@angular/core';
import { TermsPartialState } from './terms-of-service.reducer';
import { Store } from '@ngrx/store';
import * as TermsActions from './terms-of-service.actions';
import { termsQuery } from './terms-of-service.selectors';
import { StateService } from '../application-services/state.service';
import { AcceptedTerms } from '../models/accepted-terms.model';

@Injectable({ providedIn: 'root' })
export class TermsOfServiceFacade {
  termsDownloadUrl$ = this.store.select(termsQuery.getTermsDownloadUrl);
  isTermsLoaded$ = this.store.select(termsQuery.isTermsLoaded);
  termsOfService$ = this.store.select(termsQuery.getTermsOfService);
  isTermsAccepted$ = this.store.select(termsQuery.getTermsAcceptedStatus);
  featureTerms$ = this.stateService.featureTerms$;
  sku$ = this.stateService.sku$;

  constructor(private store: Store<TermsPartialState>, private stateService: StateService) {}

  getTermsOfService(sku: string) {
    this.store.dispatch(TermsActions.getTermsOfService(sku));
  }

  acceptTermsOfService(acceptedTerms: AcceptedTerms) {
    this.store.dispatch(TermsActions.acceptTermsOfService(acceptedTerms));
  }

  getAcceptanceTermsStatus(sku: string) {
    this.store.dispatch(TermsActions.getAcceptanceTermsStatus(sku));
  }

  logout() {
    this.stateService.logout();
  }
}
