import { Observable } from "rxjs";

export abstract class StateService {
    abstract viewSettingsGroupKey$: Observable<string>;
    abstract isGridEdited$: Observable<boolean>;
    abstract setGridEdited(isGridEdited: boolean);
}
