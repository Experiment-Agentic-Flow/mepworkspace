
import { Injectable } from "@angular/core";
import { Observable } from 'rxjs';
import { EstimatesFacade, Estimate } from "@hcworkspace/hcui/estimates/data-access";
import { StateService } from '@hcworkspace/hcui/content-providers/my-content/data-access';

@Injectable({ providedIn: 'root' })
export class ContentProvidersMyContentDataAccessStateService extends StateService {
  selectedEstimate$: Observable<Estimate>;

  constructor(estimateFacade: EstimatesFacade) {
    super();
    this.selectedEstimate$ = estimateFacade.selectedEstimate$;
  }
}
