import { ExplorerConfig } from '@hcworkspace/fmsconnect/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract sessionToken$: Observable< {
    uuid: string;
    expires: string;
    accessToken: string;
    idToken?: string;
    name: string;
    email: string;
    roles: string[];
    jwt: string;
  }>;

  abstract explorerConfig$: Observable<ExplorerConfig>;
};
