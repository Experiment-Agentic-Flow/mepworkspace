import { Observable } from "rxjs";
import { SessionToken } from "@hcworkspace/mepauthenticate";

export abstract class StateService {
    userId$: Observable<string>;
    sessionToken$: Observable<SessionToken>;
    selectedEstimateId$: Observable<string>;
    isPriceUpdateAvailable$: Observable<Boolean>;
    datePriceUpdateAvailable$: Observable<Date>;
}