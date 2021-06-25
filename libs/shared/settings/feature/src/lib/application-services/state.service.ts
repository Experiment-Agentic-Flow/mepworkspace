import { Observable } from "rxjs";

export abstract class StateService {
  abstract userAppData$: Observable<any>;
  abstract userAppDataLoaded$: Observable<boolean>;
  abstract isScalesLoading$;
  abstract scales$;
  abstract loadUserAppSettings();
  abstract saveUserAppSettings(UserSettings);
  abstract loadScales();

}
