import { FeatureToggleData } from "@hcworkspace/shared/feature-flags/model";
import { Observable } from "rxjs";

export abstract class StateService {
  abstract isUkLicense$: Observable<boolean>;
  abstract isEUContent$: Observable<boolean>;
  abstract isCHLicense$: Observable<boolean>;
  abstract selectedEstimate$: Observable<any>;
  abstract isLicenseLoaded$: Observable<boolean>;
  abstract featureFlagData$: Observable<FeatureToggleData>
  abstract isFlagsLoaded$: Observable<boolean>;
  abstract isDiscoveryDrillDownEnabled$: Observable<boolean>;
  abstract isAssembliesDrilldownEnabled$: Observable<boolean>;
}
