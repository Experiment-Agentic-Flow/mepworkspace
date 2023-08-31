import { Injectable } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { StateService } from '@hcworkspace/shared/estimating/annotation-styles/feature';

@Injectable({ providedIn: 'root' })
export class SharedStylesFeatureStateService extends StateService {
  selectedEstimate$ = this.estimatesFacade.selectedEstimate$;

  constructor(private estimatesFacade: EstimatesFacade) {
    super();
  }
}
