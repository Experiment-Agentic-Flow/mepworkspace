
import { Injectable } from "@angular/core";
import { LicenseFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { StateService } from "@hcworkspace/estimates";

@Injectable({ providedIn: 'root' })
export class EstimatesStateService extends StateService {

  isUkLicense$: Observable<boolean>;
  featureScheduleItems$: Observable<boolean>;

  constructor(licenseFacade: LicenseFacade) {
    super();
    this.isUkLicense$ = licenseFacade.isUkLicenseFlag$;
    this.featureScheduleItems$ = licenseFacade.featureScheduleItems$;
  }

}
