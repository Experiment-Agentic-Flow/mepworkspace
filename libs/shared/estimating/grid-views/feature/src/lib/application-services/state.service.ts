import { Observable } from "rxjs";

export abstract class StateService {
    abstract isGridEdited$: Observable<boolean>;
    abstract setGridEdited(isGridEdited: boolean);
}
