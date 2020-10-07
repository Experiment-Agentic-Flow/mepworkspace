import { FeatureToggleData } from "@hcworkspace/data-models/estimate-models";
import { Observable } from "rxjs";

export abstract class CloseoutStateService {
  abstract hideSystems$: Observable<boolean>;
  abstract featureFlagData$: Observable<FeatureToggleData>;
}
