import { HideSystemsService } from './../services/hide-systems.service';
import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/estimates/feature';

@Injectable({ providedIn: 'root' })
export class EstimatesStateService extends StateService {
  isUkLicense$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  featureScheduleItems$: Observable<boolean>;
  featureMCAALabor$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  isHideSystems$: Observable<boolean>;

  constructor(licenseFacade: LicenseFacade, private hideSystemService: HideSystemsService) {
    super();
    this.isUkLicense$ = licenseFacade.isUkLicenseFlag$;
    this.isCHLicense$ = licenseFacade.isCHLicenseFlag$;
    this.featureScheduleItems$ = licenseFacade.featureScheduleItems$;
    this.featureMCAALabor$ = licenseFacade.featureMCAALabor$;
    this.isEUContent$ = licenseFacade.isEUContent$;
    this.isHideSystems$ = this.hideSystemService.checkHideSystems();
  }

}
