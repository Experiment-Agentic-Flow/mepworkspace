import { Observable } from "rxjs";
export abstract class StateService {
    abstract lcFeatures$: Observable<boolean>;
    abstract enableMultiSelection$: Observable<boolean>;
    abstract enableNewScales$: Observable<boolean>;
    abstract enableReordering$: Observable<boolean>;
    abstract enableNewDrawingList$: Observable<boolean>;
    abstract userId$: Observable<string>;
    abstract accessToken$: Observable<string>;
    abstract selectedEstimateId$: Observable<string>;
    abstract drawingsConvertURI: string;
    abstract canDeleteDrawing(id: string): Observable<boolean>;
    abstract updateAnnotationsScale(drawingId: string, scaleMultiplier: number);
    abstract updateEstimateItemsScale(drawingId: string, scaleMultiplierRatio: number);
    abstract clearSession();
}

