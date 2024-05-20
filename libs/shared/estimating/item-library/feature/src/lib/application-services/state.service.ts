import { Region } from '@hcworkspace/shared/application-settings/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract featureMigrateLegacyItems$: Observable<boolean>;
}
