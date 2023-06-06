import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/viconext/qty-takeoff/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class QuantityTakeoffDataAccessStateService extends StateService {
  accessToken$: Observable<string>;

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {
    super();
    this.accessToken$ = this.mepAuthenticateFacade.token$;
  }
}
