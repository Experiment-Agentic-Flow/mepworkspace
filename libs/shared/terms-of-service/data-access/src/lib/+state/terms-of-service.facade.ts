import { Injectable } from '@angular/core';
import { TermsPartialState } from './terms-of-service.reducer';
import { Store } from '@ngrx/store';
import * as TermsActions from './terms-of-service.actions';
import { termsQuery } from './terms-of-service.selectors';
import { StateService } from '../application-services/state.service';

@Injectable({ providedIn: 'root' })
export class TermsOfServiceFacade {
  termsDownloadUrl$ = this.store.select(termsQuery.getTermsDownloadUrl);
  isTermsLoaded$ = this.store.select(termsQuery.isTermsLoaded);
  featureTerms$ = this.stateService.featureTerms$;
  sku$ = this.stateService.sku$;

  constructor(private store: Store<TermsPartialState>, private stateService: StateService) {}

  getTermsOfService(sku: string) {
    this.store.dispatch(TermsActions.getTermsOfServiceUrl(sku));
  }

  logout() {
    this.stateService.logout();
  }
}
