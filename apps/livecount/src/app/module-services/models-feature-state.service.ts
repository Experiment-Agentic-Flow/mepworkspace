import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/livecount/models/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';


@Injectable({
  providedIn: 'root',
})
export class ModelsFeatureStateService extends StateService {
  selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
  constructor(private estimatesFacade: EstimatesFacade) {
    super();
  }
}
