import { Observable } from 'rxjs';
import { Region } from '@hcworkspace/data-models/estimate-models';

export abstract class StateService {
  abstract region$: Observable<Region>;
  abstract userId$: Observable<string>;
}
