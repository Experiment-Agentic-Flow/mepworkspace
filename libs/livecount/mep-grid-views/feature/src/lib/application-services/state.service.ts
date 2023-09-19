import { Observable } from "rxjs";

export abstract class StateService {
    abstract viewSettingsGroupKey$: Observable<string>;
    
    abstract setGridEdited(isGridEdited: boolean);
}
