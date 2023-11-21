import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/hcui/takeoff/estimate-assemblies/data-access';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TakeoffEstimateAssembliesDataAccessStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  accessToken$: Observable<string>;

  constructor(
    private estimateFacade: HcuiEstimatesFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {
    super();
    this.selectedEstimateId$ = this.estimateFacade.selectedEstimateId$;
    this.accessToken$ = this.mepAuthenticateFacade.token$;
  }
}
