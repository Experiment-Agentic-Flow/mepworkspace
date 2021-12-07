import { Observable } from 'rxjs';
import { FeatureToggleData } from "@hcworkspace/shared/feature-flags/model";

export abstract class StateService {
  abstract featureFlagData$: Observable<FeatureToggleData>;
}
