import { Injectable } from '@angular/core';
import { LayersStateService } from '@hcworkspace/shared/layers/data-access';
import { Observable } from 'rxjs';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { EcuiEstimatesFacade } from '@hcworkspace/ecui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class LayersStateApiService extends LayersStateService {
  accessToken$: Observable<string>;
  customerId$: Observable<string>;
  estimateId$: Observable<string>;

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade,
    private estimatesFacade: EcuiEstimatesFacade
  ) {
    super();
    this.accessToken$ = this.mepAuthenticateFacade.token$;
    this.customerId$ = this.customerFacade.customer$.pipe(map((customer) => customer?.accountId));
    this.estimateId$ = this.estimatesFacade.selectedEstimateId$;
  }
}
