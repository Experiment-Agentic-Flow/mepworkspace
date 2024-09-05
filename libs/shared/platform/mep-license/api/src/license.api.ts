import { Observable } from 'rxjs';

/**
 * `LicenseApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class LicenseApi {
  readonly licenseAccountId$: Observable<string>;
}
