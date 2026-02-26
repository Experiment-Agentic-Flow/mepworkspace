import { Observable } from 'rxjs';

/**
 * Public state contract for the Terms of Service feature.
 *
 * This abstract service is defined in the API layer so higher-level
 * consumers (apps, features) can depend only on this contract while
 * the data-access library provides a concrete implementation.
 *
 * Layering rule: API library must not import data-access; instead the
 * data-access implementation will import and implement this contract.
 */
export abstract class TermsOfServiceApi {
  /**
   * Emits true once the currently authenticated user has accepted the active Terms of Service
   * version (e.g. identified via the `TERMS_CONFIG_COMMON_TAG`). Consumers can gate protected UI
   * or navigation on this stream. The underlying implementation should provide a hot observable
   * that updates on acceptance events and completes only on app/module teardown.
   */
  abstract isTermsAccepted$: Observable<boolean>;

  /**
   * Provides the URL where the current Terms of Service document (PDF/HTML) can be downloaded.
   * Should emit a non-empty, fully-qualified or app-relative URL whenever the active terms version
   * changes (e.g., after a feature flag or environment tag update). Consumers can bind directly
   * in templates or trigger a download action. Must never emit unsafe or unsanitized user input.
   */
  abstract termsDownloadUrl$: Observable<string>;
}
