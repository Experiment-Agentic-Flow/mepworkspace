import { Injectable } from '@angular/core';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LayersStateService } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class LayersStateApiService extends LayersStateService {
  accessToken$: Observable<string>;
  customerId$: Observable<string>;
  estimateId$: Observable<string>;

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade,
    private estimatesFacade: EstimatesFacade
  ) {
    super();
    this.accessToken$ = this.mepAuthenticateFacade.token$;
    this.customerId$ = this.customerFacade.customer$.pipe(
      map((customer) => {
        return customer?.accountId;
      })
    );
    this.estimateId$ = this.estimatesFacade.selectedEstimateId$;
  }
}
