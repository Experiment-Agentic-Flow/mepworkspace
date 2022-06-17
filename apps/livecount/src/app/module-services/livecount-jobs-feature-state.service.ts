import { Injectable } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { StateService } from '@hcworkspace/livecount/jobs/feature';

@Injectable({ providedIn: 'root' })
export class LivecountJobsFeatureStateService extends StateService {
  
  constructor(
    private estimatesFacade: EstimatesFacade,
  ) {
    super();    
  }

  loadAllEstimates(){
    this.estimatesFacade.loadAll();
  }
 
}
