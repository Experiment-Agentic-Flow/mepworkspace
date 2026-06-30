import { DestroyRef, inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs/operators';
import * as TC from 'trimble-connect-sdk';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { PSET_SERVICE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';

@Injectable({
  providedIn: 'root',
})
export class PsetServiceClient extends TC.PSet {
  private readonly destroyRef = inject(DestroyRef);
  private readonly psetServiceUri = inject(PSET_SERVICE_URI);
  private readonly authenticateApi = inject(AuthenticateApi);

  constructor() {
    super();
    this.config.serviceUri = this.psetServiceUri + '/';

    // Follows the same pattern as OrganizerClient — only set credentials when a valid
    // token is emitted; null emissions (logout/revocation) are filtered out so the SDK
    // does not attempt requests with cleared credentials while the app is still mounted.
    this.authenticateApi.accessToken$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        filter((token) => token != null)
      )
      .subscribe((token) => {
        this.config.credentials = { token };
      });
  }
}
