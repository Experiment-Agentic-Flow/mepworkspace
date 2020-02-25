import { Injectable } from "@angular/core";
import { StateService } from "@hcworkspace/ticksheet";
import { Observable } from "rxjs";
import { LicenseFacade } from "@hcworkspace/persist";
import { FeatureToggleData } from "libs/persist/src/lib/models/featureToggle-model";

@Injectable({ providedIn: 'root' })
export class TakeoffTicksheetfStateService extends StateService {

  isUkLicense$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;

  constructor(private licenseFacade: LicenseFacade) {
    super();
    this.isUkLicense$ = this.licenseFacade.isUkLicenseFlag$;
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
  }
}
