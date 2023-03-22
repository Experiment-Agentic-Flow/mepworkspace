import { Region } from '@hcworkspace/shared/application-settings/model';
import { Observable } from 'rxjs';

export abstract class StateService {
    abstract userSettings$: Observable<any>;
    abstract region$: Observable<Region>;
    abstract saveUserSettings(settings);
}
