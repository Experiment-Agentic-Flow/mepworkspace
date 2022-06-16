import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EstimateTakeoffDataAccessStateService extends StateService {
  isLengthCountAssembliesEnabled$: Observable<boolean>;
  isPriceLaborSplitEnabled$: Observable<boolean>;
  selectedEstimateId$: Observable<string>;

  constructor(private licenseFacade: LicenseFacade, private estimateFacade: HcuiEstimatesFacade) {
    super();
    this.isLengthCountAssembliesEnabled$ = this.licenseFacade.featureLengthCountAssemblies$;
    this.isPriceLaborSplitEnabled$ = this.licenseFacade.featureDevPriceLabourUnit$;
    this.selectedEstimateId$ = this.estimateFacade.selectedEstimateId$;
  }
}
