import { filter, takeWhile } from 'rxjs/operators';
import { Inject, Injectable, OnDestroy } from '@angular/core';
import * as TC from 'trimble-connect-sdk';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ORGANIZER_URI } from '@hcworkspace/hcui/wbs/tokens';

@Injectable({
  providedIn: 'root',
})
export class OrganizerClient extends TC.Organizer implements OnDestroy {
  isAlive = true;
  constructor(
    @Inject(ORGANIZER_URI) private organizerURI: string,
    private authenticateApi: AuthenticateApi
  ) {
    super();
    this.authenticateApi.accessToken$
      .pipe(
        takeWhile(() => this.isAlive),
        filter((token) => token != null)
      )
      .subscribe((token) => {
        this.config.credentials = { token: token };
        this.config.serviceUri = this.organizerURI + '/';
      });
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
