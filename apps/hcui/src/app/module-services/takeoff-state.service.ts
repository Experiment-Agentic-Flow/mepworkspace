import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/takeoff';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/persist';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { HideSystemsService } from '../services/hide-systems.service';

@Injectable({ providedIn: 'root' })
export class TakeoffStateService extends StateService {
  isUkLicense$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
  isEUContent$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  isHideSystems$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade, private hideSystemsService: HideSystemsService) {
    super();
    this.isUkLicense$ = this.licenseFacade.isUkLicenseFlag$;
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
    this.isEUContent$ = this.licenseFacade.isEUContent$;
    this.isCHLicense$ = this.licenseFacade.isCHLicenseFlag$;
    this.isHideSystems$ = this.hideSystemsService.checkHideSystems();
  }
}
