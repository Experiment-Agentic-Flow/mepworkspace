import { Observable } from "rxjs";

export abstract class StateService {
    abstract featureDevNodeSolver$: Observable<boolean>;
}
