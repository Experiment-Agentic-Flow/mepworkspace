import { Observable } from "rxjs";

export abstract class StateService {
    abstract featureContacts$: Observable<boolean>;
}
