import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract customer$: Observable<Customer>;
  abstract applicationSettings$: Observable<any>;
  abstract license$: Observable<any>;
  clearLocalStorage$?: Observable<boolean>;
  abstract subscriptionIdSKU$: Observable<string>;
}
