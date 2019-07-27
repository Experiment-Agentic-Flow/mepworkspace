import { Observable } from "rxjs";

export abstract class StateService {
    abstract featureFlags$: Observable<any>
    abstract accessToken$: Observable<string>;
    abstract selectedEstimateId$: Observable<string>;
    abstract clearSession();
    abstract canDeleteDrawing(id: string): Observable<boolean>;
}