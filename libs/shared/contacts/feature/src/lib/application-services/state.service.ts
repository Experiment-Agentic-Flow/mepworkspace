import { Observable } from "rxjs";

export abstract class StateService {
    abstract featureNewApplicationNavigation$:Observable<boolean>;
}
