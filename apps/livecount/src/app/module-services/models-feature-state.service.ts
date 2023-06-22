import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/livecount/models/feature';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';


@Injectable({
  providedIn: 'root',
})
export class ModelsFeatureStateService extends StateService {
  selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
  constructor(private estimatesFacade: HcuiEstimatesFacade) {
    super();
  }
}
