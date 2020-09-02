import { StateService } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { Estimate, EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LuckinsDataAccessStateService extends StateService {
  selectedEstimate$: Observable<Estimate>;

  constructor(private estimateFacade: EstimatesFacade) {
    super();
    this.selectedEstimate$ = this.estimateFacade.selectedEstimates$;
  }
}
