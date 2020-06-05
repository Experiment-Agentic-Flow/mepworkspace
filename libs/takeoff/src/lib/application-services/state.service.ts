import { Observable } from "rxjs";
import { FeatureToggleData } from "@hcworkspace/data-models/estimate-models";

export abstract class StateService {
  abstract isUkLicense$: Observable<boolean>;
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract isEUContent$: Observable<boolean>;
  abstract isChLicense$: Observable<boolean>;
}
