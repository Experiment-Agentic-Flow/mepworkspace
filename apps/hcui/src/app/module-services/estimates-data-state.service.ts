import { StateService } from '@hcworkspace/hcui/estimates/data-access';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { WbsTreeFilter } from '@hcworkspace/data-models/estimate-models';
import { WbsReferenceData, WbsFacade } from '@hcworkspace/hcui/wbs/data-access';

@Injectable({ providedIn: 'root' })
export class EstimatesDataStateService extends StateService {
  featureProWBS$: Observable<boolean>;
  featureProFixedWBS$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade, private wbsFacade: WbsFacade) {
    super();
    this.featureProWBS$ = this.licenseFacade.featureProWBS$;
    this.featureProFixedWBS$ = this.licenseFacade.featureProFixedWBS$;
  }

  getReferenceDataByFilter(wbsTreeFilter: WbsTreeFilter): Observable<WbsReferenceData[]> {
    return this.wbsFacade.getRegionalWbsReferenceDataByTierAndIndustry(wbsTreeFilter);
  }
}