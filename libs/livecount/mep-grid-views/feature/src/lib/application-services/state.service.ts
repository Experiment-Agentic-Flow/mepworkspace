import { Observable } from "rxjs";

export abstract class StateService {
    abstract userSettings$: Observable<any>;
    
    abstract updateUserSettings(propertyPath: string, payload: any);
}
