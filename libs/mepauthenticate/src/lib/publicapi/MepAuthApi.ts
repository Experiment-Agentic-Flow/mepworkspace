import { Observable } from 'rxjs';
import { McaaAuthDetails } from '@hcworkspace/data-models/estimate-models';

export abstract class MepAuthApi {
  abstract token$: Observable<string>;
  abstract validAuthentication$: Observable<boolean>;

  abstract authenticateMcaaToken(mcaaAuthDetails: McaaAuthDetails, authenticationCheck: boolean);
  abstract logout();
  abstract navigateToCustomer();
  abstract loginViaTpass(code: string, productId: string);
}
