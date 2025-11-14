import { Injectable } from '@angular/core';
import { TermsPartialState } from './terms-of-service.reducer';
import { Store } from '@ngrx/store';
import * as TermsActions from './terms-of-service.actions';
import { termsQuery } from './terms-of-service.selectors';
import { AcceptedTerms } from '../models/accepted-terms.model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';

@Injectable({ providedIn: 'root' })
export class TermsOfServiceFacade {
  termsDownloadUrl$ = this.store.select(termsQuery.getTermsDownloadUrl);
  isTermsLoaded$ = this.store.select(termsQuery.isTermsLoaded);
  termsOfService$ = this.store.select(termsQuery.getTermsOfService);
  isTermsAccepted$ = this.store.select(termsQuery.getTermsAcceptedStatus);
  sku$ = this.customerApi.sku$;
  validAuthentication$ = this.authenticateApi.validAuthentication$;

  constructor(private store: Store<TermsPartialState>, private customerApi: CustomerApi, private authenticateApi: AuthenticateApi) {}

  getTermsOfService(sku: string, getByTag: boolean) {
    this.store.dispatch(TermsActions.getTermsOfService(sku, getByTag));
  }

  acceptTermsOfService(acceptedTerms: AcceptedTerms) {
    this.store.dispatch(TermsActions.acceptTermsOfService(acceptedTerms));
  }

  getAcceptanceTermsStatus(sku: string, getByTag: boolean) {
    this.store.dispatch(TermsActions.getAcceptanceTermsStatus(sku, getByTag));
  }

  logout() {
    this.authenticateApi.logout();
  }
}
