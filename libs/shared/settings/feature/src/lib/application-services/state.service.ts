import { Observable } from "rxjs";

export abstract class StateService {
  abstract allCategories$: Observable<string[]>;
  abstract userAppData$: Observable<any>;
  abstract userAppDataLoaded$: Observable<boolean>;
  abstract isScalesLoading$: Observable<boolean>;
  abstract scales$;
  abstract loadUserAppSettings();
  abstract saveUserAppSettings(UserSettings);
  abstract loadScales();
}
