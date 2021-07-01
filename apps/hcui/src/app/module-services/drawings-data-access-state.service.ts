import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class DrawingsDataAccessStateService extends StateService {  
  selectedEstimateId$: Observable<string>;

  constructor(private estimatesFacade: EstimatesFacade, private licenseFacade: LicenseFacade) {
    super();
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.isometricScale$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_IsometricScale))
  }
}
