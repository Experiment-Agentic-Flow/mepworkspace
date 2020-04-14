import { Observable } from 'rxjs';
import { SessionToken, McaaAuthDetails } from '@hcworkspace/data-models/estimate-models';

export abstract class MepAuthApi {
  abstract token$: Observable<string>;
  abstract validAuthentication$: Observable<boolean>;

  abstract setToken(sessionToken: SessionToken);
  abstract authenticateMcaaToken(mcaaAuthDetails: McaaAuthDetails, authenticationCheck: boolean);
  abstract logout();
}
