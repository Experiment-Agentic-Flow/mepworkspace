import { Observable } from "rxjs";

export abstract class StateService {
    abstract userSettings$: Observable<any>;
    abstract viewSettingsGroupKey$: Observable<string>;
    
    abstract updateUserSettings(propertyPath: string, payload: any);
    abstract setSelectedViewId(viewId: string);
    abstract setGridEdited(isGridEdited: boolean);
}
