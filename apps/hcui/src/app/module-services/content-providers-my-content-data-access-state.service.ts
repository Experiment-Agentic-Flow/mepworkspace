import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/content-provider/item-library/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable({ providedIn: 'root' })
export class ContentProvidersMyContentDataAccessStateService extends StateService {
  selectedEstimate$: Observable<Estimate>;

  constructor(estimateFacade: EstimatesFacade) {
    super();
    this.selectedEstimate$ = estimateFacade.selectedEstimate$;
  }
}
