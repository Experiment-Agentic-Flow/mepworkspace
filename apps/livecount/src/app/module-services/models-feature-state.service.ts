import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/livecount/models/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { map } from 'rxjs/operators';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Injectable({
  providedIn: 'root',
})
export class ModelsFeatureStateService extends StateService {
  selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
  selectedProjectId$ = this.projectsFacade.selectedProjectId$;
  customerId$ = this.customerFacade.customer$.pipe(map((customer) => customer?.accountId));
  userId$ = this.mepAuthenticateFacade.userId$;

  constructor(
    private estimatesFacade: EstimatesFacade,
    private projectsFacade: ProjectsFacade,
    private customerFacade: CustomerFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
  ) {
    super();
  }
}
