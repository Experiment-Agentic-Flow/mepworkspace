import { Signal } from '@angular/core';
import { Observable } from 'rxjs';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
/**
 * `LicenseApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class LicenseApi {
  readonly licenseAccountId$: Observable<string>;
  readonly licenseAccountId: Signal<string>;
  readonly productSku: Signal<string>;
  
  abstract license$: Observable<TrimbleLicense>;
}
