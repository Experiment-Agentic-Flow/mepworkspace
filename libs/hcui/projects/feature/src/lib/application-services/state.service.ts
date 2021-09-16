import { Observable } from "rxjs";

export abstract class StateService {
    abstract accountId$: Observable<string>;
    abstract isTrialUser$: Observable<boolean>;
}
