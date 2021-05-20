import { FeatureToggleData } from "@hcworkspace/data-models/estimate-models";
import { Observable } from "rxjs";

export abstract class StateService {
  abstract isUkLicense$: Observable<boolean>;
  abstract isEUContent$: Observable<boolean>;
  abstract isCHLicense$: Observable<boolean>;
  abstract selectedEstimate$: Observable<any>;
  abstract isLicenseLoaded$: Observable<boolean>;
  abstract featureFlagData$: Observable<FeatureToggleData>
}