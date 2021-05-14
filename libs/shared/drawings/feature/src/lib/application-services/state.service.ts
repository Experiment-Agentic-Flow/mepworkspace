import { Observable } from "rxjs";

export abstract class StateService {
    abstract enableMultiSelection$: Observable<boolean>;
    abstract enableReordering$: Observable<boolean>;
    abstract canDeleteDrawing(id: string): Observable<boolean>;
}