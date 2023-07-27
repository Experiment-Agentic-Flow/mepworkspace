import { Injectable } from '@angular/core';
import { ModelsStateService } from '@hcworkspace/livecount/models/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { map } from 'rxjs/operators';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({
  providedIn: 'root',
})
export class ModelsDataAccessStateService extends ModelsStateService {
  selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
  selectedProjectId$ = this.projectsFacade.selectedProjectId$;
  customerId$ = this.customerFacade.customer$.pipe(map((customer) => customer?.accountId));
  constructor(
    private estimatesFacade: EstimatesFacade,
    private projectsFacade: ProjectsFacade,
    private customerFacade: CustomerFacade
  ) {
    super();
  }
}
