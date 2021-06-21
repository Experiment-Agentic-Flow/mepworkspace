import { Observable } from "rxjs";

export abstract class StateService {
 abstract loadUserAppSettings();
 abstract userAppData$: Observable<any>;
 abstract saveUserAppSettings(UserSettings);
 abstract userAppDataLoaded$: Observable<boolean>;
}
