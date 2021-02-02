import { Injectable } from "@angular/core";
import { StateService } from "@hcworkspace/schedule-items";
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Observable } from "rxjs";
import { map, filter } from "rxjs/operators";
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { LicenseFacade } from "@hcworkspace/hcui/mep-license/data-access";

@Injectable({ providedIn: 'root' })
export class ScheduleItemsStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  estimateName$: Observable<string>;
  isUkLicense$: Observable<boolean>;

  constructor(estimatesFacade: EstimatesFacade, private licenseFacade: LicenseFacade) {
    super();
    this.selectedEstimateId$ = estimatesFacade.selectedEstimateId$;
    this.estimateName$ = estimatesFacade.selectedEstimates$.pipe(filter(Boolean), map((estimate: Estimate) => estimate.name));
    this.isUkLicense$ = licenseFacade.isUkLicenseFlag$;
  }
}