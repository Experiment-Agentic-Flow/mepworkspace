import { filter } from 'rxjs/operators';
import { WbsConfig } from './../config/wbsConfig';
import { Inject, Injectable } from '@angular/core';
import * as TC from 'trimble-connect-sdk';
import { WbsStateService } from '../application-services/wbs-state.service';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class OrganizerClient extends TC.Organizer {
  constructor(@Inject(WbsConfig) private wbsConfig: WbsConfig, private stateService: WbsStateService) {
    super();
    this.stateService.accessToken$
      .pipe(
        filter(token => !(token == null)),
        map(token => {
          this.config.credentials = { token: token };
          this.config.serviceUri = this.wbsConfig.organizerURI;
        })
      )
      .subscribe();
  }
}
