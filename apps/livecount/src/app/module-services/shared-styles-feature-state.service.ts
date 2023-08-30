import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';

@Injectable({ providedIn: 'root' })
export class SharedStylesFeatureStateService extends StateService {
  selectedEstimate$ = this.estimatesFacade.selectedEstimate$;

  constructor(private estimatesFacade: EstimatesFacade) {
    super();
  }
}
