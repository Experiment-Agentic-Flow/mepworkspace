import { Observable } from 'rxjs';
import { SessionToken } from '../models/sessionToken.model';
import { McaaAuthDetails } from '../models/mcaa-auth-details.model';

export abstract class  MepAuthApi {
  abstract token$: Observable<string>;
  abstract validAuthentication$: Observable<boolean>;

  abstract setToken(sessionToken: SessionToken);
  abstract authenticateMcaaToken(mcaaAuthDetails: McaaAuthDetails, authenticationCheck: boolean);

}