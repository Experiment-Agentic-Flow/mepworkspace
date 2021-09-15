import { FeatureToggleData } from "@hcworkspace/data-models/estimate-models";
import { Observable } from "rxjs";

export abstract class StateService {
    abstract featureFlagData$: Observable<FeatureToggleData>;
    abstract featureProjects$: Observable<boolean>;
}
