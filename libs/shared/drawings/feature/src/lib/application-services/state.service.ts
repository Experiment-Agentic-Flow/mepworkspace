import { Observable } from "rxjs";
export abstract class StateService {
    abstract lcFeatures$: Observable<boolean>;
    abstract enableMultiSelection$: Observable<boolean>;
    abstract enableNewScales$: Observable<boolean>;
    abstract enableReordering$: Observable<boolean>;
    abstract userId$: Observable<string>;
    abstract drawingIdsHasAnnotations$: Observable<string[]>;
    abstract canDeleteDrawing(id: string): Observable<boolean>;
    abstract getDrawingsWithAnnotations(estimateId: string);
    abstract updateAnnotationsScale(drawingId: string, scaleMultiplier: number);
    abstract updateEstimateItemsScale(drawingId: string, scaleMultiplierRatio: number);
}

