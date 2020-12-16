import { filter, takeWhile } from 'rxjs/operators';
import { WbsConfig } from './../config/wbsConfig';
import { Inject, Injectable, OnDestroy } from '@angular/core';
import * as TC from 'trimble-connect-sdk';
import { WbsStateService } from '../application-services/wbs-state.service';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class OrganizerClient extends TC.Organizer implements OnDestroy {
  isAlive = true;
  constructor(@Inject(WbsConfig) private wbsConfig: WbsConfig, private stateService: WbsStateService) {
    super();
    this.stateService.accessToken$
      .pipe(
        takeWhile(() => this.isAlive),
        filter(token => token != null)
      )
      .subscribe(token => {
        this.config.credentials = { token: token };
        this.config.serviceUri = this.wbsConfig.organizerURI;
      });
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
