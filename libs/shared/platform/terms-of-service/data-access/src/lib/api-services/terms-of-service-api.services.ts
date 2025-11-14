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

  /** Current SKU observable sourced from facade selector */
  readonly sku$ = this.termsOfServiceFacade.sku$;
  
  /** Emits true when the user's authentication satisfies Terms of Service preconditions */
  readonly validAuthentication$ = this.termsOfServiceFacade.validAuthentication$;

  logout() {
    // Delegates logout domain action to facade; keeps API surface minimal & implementation-agnostic
    this.termsOfServiceFacade.logout();
  }
}
