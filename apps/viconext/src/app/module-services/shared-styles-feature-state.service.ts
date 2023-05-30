import { Injectable } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { StateService } from '@hcworkspace/shared/estimating/annotation-styles/feature';
//import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class SharedStylesFeatureStateService extends StateService {
  isIndustrySelectionEnabled$: Observable<boolean>;
  estimateId$: Observable<string>;

  constructor(//private licenseFacade: LicenseFacade,
     private estimatesFacade: EstimatesFacade) {
    super();
    this.isIndustrySelectionEnabled$ = of(false);
    this.estimateId$ = of("676f2833-434f-49f4-81d9-3537c34a69e5");
  }
}
