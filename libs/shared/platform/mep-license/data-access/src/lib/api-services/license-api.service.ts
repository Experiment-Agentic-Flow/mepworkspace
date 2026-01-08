import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { map } from 'rxjs';
import { LicenseFacade } from '../+state/license/license.facade';

/**
 * `LicenseApiService`
 * Implements the LicenseApi interface that provides access to license related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the LicenseApi. It is not intended to be used directly.
 * Consumers should instead inject the LicenseApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class LicenseApiService implements LicenseApi {
  licenseAccountId$ = this.licenseFacade.licenseAccountId$;
  licenseAccountId = toSignal(this.licenseFacade.licenseAccountId$);
  productSku = toSignal(this.licenseFacade.license$.pipe(map((license) => license?.productSku || null)));
  license$ = this.licenseFacade.license$;

  constructor(private licenseFacade: LicenseFacade) {}
}
