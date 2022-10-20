import { filter, takeWhile } from 'rxjs/operators';
import { Inject, Injectable, OnDestroy } from '@angular/core';
import * as TC from 'trimble-connect-sdk';
import { LayersStateService } from '../application-services/layers-state.service';
import { LayersConfig } from '../config/layersConfig';

@Injectable({
  providedIn: 'root',
})
export class OrganizerClient extends TC.Organizer implements OnDestroy {
  isAlive = true;
  constructor(@Inject(LayersConfig) private layersConfig: LayersConfig, private stateService: LayersStateService) {
    super();
    this.stateService.accessToken$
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
