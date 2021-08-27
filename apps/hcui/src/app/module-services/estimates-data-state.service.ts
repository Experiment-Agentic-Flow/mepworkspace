import { StateService } from '@hcworkspace/hcui/estimates/data-access';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { WbsTreeFilter } from '@hcworkspace/data-models/estimate-models';
import { WbsReferenceData, WbsFacade } from '@hcworkspace/hcui/wbs/data-access';

@Injectable({ providedIn: 'root' })
export class EstimatesDataAccessStateService extends StateService {
  constructor(private wbsFacade: WbsFacade) {
    super();
  }

  getReferenceDataByFilter(wbsTreeFilter: WbsTreeFilter): Observable<WbsReferenceData[]> {
    return this.wbsFacade.getRegionalWbsReferenceDataByTierAndIndustry(wbsTreeFilter);
  }
}