import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract applicationName: string;

  abstract license$: Observable<any>;
  abstract userId$: Observable<string>;
  abstract sessionToken$: Observable<SessionToken>;
};
