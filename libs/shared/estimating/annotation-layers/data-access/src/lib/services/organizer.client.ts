import { filter, takeWhile } from 'rxjs/operators';
import { Inject, Injectable, OnDestroy } from '@angular/core';
import * as TC from 'trimble-connect-sdk';
import { LayersConfig } from '../config/layersConfig';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

@Injectable({
  providedIn: 'root',
})
export class OrganizerClient extends TC.Organizer implements OnDestroy {
  isAlive = true;
  constructor(
    @Inject(LayersConfig) private layersConfig: LayersConfig,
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
        this.config.serviceUri = this.layersConfig.organizerURI;
      });
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
