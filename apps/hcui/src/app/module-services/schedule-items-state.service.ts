import { Injectable } from "@angular/core";
import { StateService } from "@hcworkspace/schedule-items";
import { EstimatesFacade, LicenseFacade } from "@hcworkspace/persist";
import { Observable } from "rxjs";

@Injectable({ providedIn: 'root' })
export class ScheduleItemsStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  isUkLicense$: Observable<boolean>;

  constructor(estimatesFacade: EstimatesFacade, private licenseFacade: LicenseFacade) {
    super();
    this.selectedEstimateId$ = estimatesFacade.selectedEstimateId$;
    this.isUkLicense$ = licenseFacade.isUkLicenseFlag$;
  }
}