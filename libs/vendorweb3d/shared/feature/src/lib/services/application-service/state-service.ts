import { Observable } from 'rxjs';

export abstract class StateService {
  abstract hasBasicAccess$: Observable<boolean>;
  abstract hasExtendedAccess$: Observable<boolean>;
  abstract isAuthenticated$: Observable<boolean>;
}
