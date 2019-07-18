import { Observable } from "rxjs";

export abstract class StateService {
    accessToken$: Observable<string>;
    selectedEstimateId$: Observable<string>;
    abstract clearSession();
    abstract canDeleteDrawing(id: string): Observable<boolean>;
}