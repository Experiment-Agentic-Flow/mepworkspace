import { Observable } from "rxjs";
import { FeatureToggleData } from "libs/persist/src/lib/models/featureToggle-model";

export abstract class StateService {
    abstract isUkLicense$: Observable<boolean>;
    abstract featureFlagData$: Observable<FeatureToggleData>;
}
