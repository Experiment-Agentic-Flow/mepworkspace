import { View } from "@hcworkspace/livecount/quantity-takeoff/model";
import { Observable } from "rxjs";

export abstract class StateService {
    abstract userSettings$: Observable<any>;
    
    abstract updateUserSettings(propertyPath: string, payload: any);
    abstract setSelectedViewId(viewId: string);
}
