import { Observable } from "rxjs";

export abstract class StateService {
    userId$: Observable<string>;
    selectedEstimateId$: Observable<string>;
    isPriceUpdateAvailable$: Observable<Boolean>;
    datePriceUpdateAvailable$: Observable<Date>;
}