import { Observable } from "rxjs";

export abstract class StateService {
    accessToken$: Observable<string>;
    selectedEstimateId$: Observable<string>;
    abstract clearSession();
}