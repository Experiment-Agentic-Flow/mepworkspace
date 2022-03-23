import { Observable } from 'rxjs';
import { SessionToken } from '@hcworkspace/shared/mep-authenticate/data-access';

export abstract class StateService {
  abstract sessionToken$: Observable<SessionToken>;
}
