import { Observable } from 'rxjs';

export abstract class StateService {
  abstract userSettings$: Observable<any>;
  abstract isUserSettingsLoaded$: Observable<boolean>;
  abstract saveUserSettings(any);
}
