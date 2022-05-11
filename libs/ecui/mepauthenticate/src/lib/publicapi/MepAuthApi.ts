import { SessionToken } from '@hcworkspace/ecui/twine-persist';
import { Observable } from 'rxjs';

export abstract class MepAuthApi {
  abstract token$: Observable<string>;
  abstract validAuthentication$: Observable<boolean>;

  abstract setToken(sessionToken: SessionToken);
  abstract logout();
  abstract authenticatedLogin();
}
