import { Observable } from "rxjs";

export abstract class StateService {
    abstract isUkLicense$: Observable<boolean>;
    abstract featureScheduleItems$: Observable<boolean>;
}
