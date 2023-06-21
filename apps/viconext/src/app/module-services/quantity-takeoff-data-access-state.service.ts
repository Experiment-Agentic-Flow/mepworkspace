import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class QuantityTakeoffDataAccessStateService extends StateService {
  accessToken$: Observable<string>;
  userId$: Observable<string>;
  mockEstimateId = '094c1af3-93f6-4f3b-9b00-e88e7e0f111a';
  selectedEstimateId$: Observable<string> = of(this.mockEstimateId); // Hardcoded for now;

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {
    super();
    this.accessToken$ = this.mepAuthenticateFacade.token$;
    this.userId$ = this.mepAuthenticateFacade.userId$;
  }
}
