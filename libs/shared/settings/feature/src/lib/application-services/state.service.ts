import { Observable } from "rxjs";

export abstract class StateService {
    abstract allSymbolPoints$: Observable<any>;
    abstract selectedSymbolPoints$: Observable<any>;
    abstract loadAllSymbolPoints();
    abstract loadSelectedSymbolPoints();
    abstract updateSelectedSymbolPoints(selectedSymbolPoints);
}
