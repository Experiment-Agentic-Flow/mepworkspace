import { FeatureToggleData } from "@hcworkspace/shared/feature-flags/model";
import { Observable } from "rxjs";

export abstract class StateService {
    abstract featureFlagData$: Observable<FeatureToggleData>;
    abstract featureProjects$: Observable<boolean>;
}
