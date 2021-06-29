import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/shared/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

@Injectable({
  providedIn: 'root'
})
export class DrawingsDataAccessStateService extends StateService {  
  selectedEstimateId$: Observable<string>;

  constructor(private estimatesFacade: EstimatesFacade) {
    super();
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.isometricScale$ = of(true);
  }
}
