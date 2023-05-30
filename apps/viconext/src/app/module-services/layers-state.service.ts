import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LayersStateService } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class LayersStateApiService extends LayersStateService {
  accessToken$: Observable<string>;
  customerId$: Observable<string>;
  estimateId$: Observable<string>;

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
   
    private estimatesFacade: HcuiEstimatesFacade
  ) {
    super();
    this.accessToken$ = this.mepAuthenticateFacade.token$;
    this.customerId$ = of(<string>{});
    this.estimateId$ = of("676f2833-434f-49f4-81d9-3537c34a69e5");
  }
}
