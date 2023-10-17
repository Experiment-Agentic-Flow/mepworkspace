
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract applicationSettings$: Observable<ApplicationSettings>;
  abstract hvacFeatureEnabled$: Observable<boolean>;
}
