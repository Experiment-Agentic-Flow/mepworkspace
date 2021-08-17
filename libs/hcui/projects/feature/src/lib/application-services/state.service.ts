import { Observable } from "rxjs";

export abstract class StateService {
    abstract featureNewEstimates$: Observable<boolean>;
}