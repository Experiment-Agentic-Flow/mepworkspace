import { Injectable } from "@angular/core";
import { StateService } from "@hcworkspace/hcui/takeoff/data-access";
import { Observable } from "rxjs";
import { LicenseFacade } from "@hcworkspace/persist";
import { FeatureToggleData } from "@hcworkspace/data-models/estimate-models";

@Injectable({ providedIn: 'root' })
export class TakeoffStateService extends StateService {

  isUkLicense$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
  isEUContent$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade) {
    super();
    this.isUkLicense$ = this.licenseFacade.isUkLicenseFlag$;
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
    this.isEUContent$ = this.licenseFacade.isEUContent$;
    this.isCHLicense$ = this.licenseFacade.isCHLicenseFlag$;
  }
}
