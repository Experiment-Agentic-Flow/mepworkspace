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
	/** SKU identifying the current licensed product context */
	abstract sku$: Observable<string>;
	/** Emits true when the current authentication/session is valid */
	abstract validAuthentication$: Observable<boolean>;
	/** Perform a logout / session termination */
	abstract logout();
}
