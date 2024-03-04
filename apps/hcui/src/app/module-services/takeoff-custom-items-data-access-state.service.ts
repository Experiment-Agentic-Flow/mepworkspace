import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable } from 'rxjs';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'root' })
export class TakeoffCustomItemsDataAccessStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  accessToken$: Observable<string>;
  contentProviders$: Observable<ContentProvider[]>;

  constructor(
    private estimateFacade: HcuiEstimatesFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {
    super();
    this.selectedEstimateId$ = this.estimateFacade.selectedEstimateId$;
    this.accessToken$ = this.mepAuthenticateFacade.token$;
  }
}
