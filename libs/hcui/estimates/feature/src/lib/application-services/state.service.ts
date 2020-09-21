import { Observable } from "rxjs";

export abstract class StateService {
    abstract isUkLicense$: Observable<boolean>;
    abstract isCHLicense$: Observable<boolean>;
    abstract featureScheduleItems$: Observable<boolean>;
    abstract featureMCAALabor$: Observable<boolean>;
    abstract isEUContent$: Observable<boolean>;
    abstract isHideSystems$: Observable<boolean>;
}
