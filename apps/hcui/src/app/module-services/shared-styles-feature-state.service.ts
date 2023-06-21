import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SharedStylesFeatureStateService extends StateService {
  estimateId$: Observable<string>;

  constructor(private estimatesFacade: EstimatesFacade) {
    super();
    this.estimateId$ = this.estimatesFacade.selectedEstimateId$;
  }
}
