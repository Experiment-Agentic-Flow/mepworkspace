import { Observable } from "rxjs";

export abstract class StateService {
    abstract lcFeatures$: Observable<boolean>;
    abstract enableMultiSelection$: Observable<boolean>;
    abstract enableReordering$: Observable<boolean>;
    abstract canDeleteDrawing(id: string): Observable<boolean>;
    abstract enableNewDrawingList$: Observable<boolean>;
}