import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract sessionToken$: Observable<SessionToken>;
}
