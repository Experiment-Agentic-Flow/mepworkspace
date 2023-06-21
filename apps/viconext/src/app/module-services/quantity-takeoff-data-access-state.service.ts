import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable, of } from 'rxjs';
import { MockService } from '../services/mock.service';

@Injectable({ providedIn: 'root' })
export class QuantityTakeoffDataAccessStateService extends StateService {
  accessToken$: Observable<string>;
  selectedEstimateId$: Observable<string> = of(this.mockService.loadEstimate().id);
  userId$: Observable<string>;

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade, private mockService: MockService) {
    super();
    this.accessToken$ = this.mepAuthenticateFacade.token$;
    this.userId$ = this.mepAuthenticateFacade.userId$;
  }
}
