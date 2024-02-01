import { Observable } from 'rxjs';
import { Region } from '@hcworkspace/shared/application-settings/model';

export abstract class StateService {
  abstract region$: Observable<Region>;
}
