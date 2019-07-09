import { Observable } from "rxjs";

export abstract class StateService {
    userId$: Observable<string>;
    selectedEstimateId$: Observable<string>;
    estimatePriceUpdateDate$: Observable<string>;
}