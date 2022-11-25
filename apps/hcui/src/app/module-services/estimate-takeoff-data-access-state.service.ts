import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/takeoff/estimate/data-access';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EstimateTakeoffDataAccessStateService extends StateService {
  isPriceLaborSplitEnabled$: Observable<boolean>;
  selectedEstimateId$: Observable<string>;
  accessToken$: Observable<string>;

  constructor(
    private licenseFacade: LicenseFacade,
    private estimateFacade: HcuiEstimatesFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {
    super();
    this.isPriceLaborSplitEnabled$ = this.licenseFacade.featureDevPriceLabourUnit$;
    this.selectedEstimateId$ = this.estimateFacade.selectedEstimateId$;
    this.accessToken$ = this.mepAuthenticateFacade.token$;
  }
}
