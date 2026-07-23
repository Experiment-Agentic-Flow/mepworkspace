import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class QuantityTakeoffDataAccessStateService extends StateService {
  accessToken$: Observable<string>;
  selectedEstimateId$: Observable<string> = this.estimatesFacade.selectedEstimateId$;

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private estimatesFacade: EstimatesFacade
  ) {
    super();
    this.accessToken$ = this.mepAuthenticateFacade.token$;
  }
}
