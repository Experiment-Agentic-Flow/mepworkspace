import { Injectable } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { StateService } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SharedStylesDataAccessStateService extends StateService {
  estimateId$: Observable<string>;

  constructor(private estimatesFacade: EstimatesFacade) {
    super();
    this.estimateId$ = this.estimatesFacade.selectedEstimateId$;
  }
}
