import { inject, Injectable } from '@angular/core';
import { TermsOfServiceApi } from '@hcworkspace/shared/platform/terms-of-service/api';
import { TermsOfServiceFacade } from '../+state/terms-of-service.facade';

/**
 * TermsOfServiceApiService
 * ------------------------
 * Layer role: Implements the public API contract (`TermsOfServiceApi`) for the Terms of Service domain
 * by delegating to the full data-access layer (facade, selectors, actions/effects, and future signal-based
 * primitives). This lives in the data-access layer so UI / feature libraries depend only on the stable API
 * surface, not on internal state management or orchestration details.
 */

@Injectable({
  providedIn: 'root',
})
export class TermsOfServiceApiService implements TermsOfServiceApi {
  private termsOfServiceFacade = inject(TermsOfServiceFacade);

  readonly isTermsAccepted$ = this.termsOfServiceFacade.isTermsAccepted$;
  readonly termsDownloadUrl$ = this.termsOfServiceFacade.termsDownloadUrl$;
}
