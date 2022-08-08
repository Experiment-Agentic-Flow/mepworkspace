import { Injectable } from '@angular/core';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { StateService } from '@hcworkspace/shared/content-search/feature';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ContentSearchStateService extends StateService {
  selectedLineItem$: Observable<EstimateLineItem>;

  constructor(private estimateTakeoffFacade: EstimateTakeoffFacade) {
    super();

    this.selectedLineItem$ = this.estimateTakeoffFacade.selectedLineItem$;
  }
}
