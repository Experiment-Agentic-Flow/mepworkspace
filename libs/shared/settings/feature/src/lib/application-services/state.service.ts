import { Observable } from "rxjs";
import { UserSettings } from '@hcworkspace/data-models/estimate-models';

export abstract class StateService {
 abstract loadUserAppSettings();
 abstract userAppData$: Observable<any>;
 abstract saveUserAppSettings(UserSettings);
}
