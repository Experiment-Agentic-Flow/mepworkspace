import { Observable } from 'rxjs';

export abstract class StateService {
  abstract sku$: Observable<string>;
  abstract validAuthentication$: Observable<boolean>;
  abstract logout();
}
