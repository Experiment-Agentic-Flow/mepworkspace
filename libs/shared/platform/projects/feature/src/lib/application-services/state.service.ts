import { Observable } from 'rxjs';

export abstract class StateService {
  abstract license$: Observable<any>;
  abstract userId$: Observable<string>;
  abstract isProjectAddressVisible$: Observable<boolean>;
}
