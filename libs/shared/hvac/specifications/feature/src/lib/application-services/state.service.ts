import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract customer$: Observable<Customer>;
  abstract applicationSettings$: Observable<ApplicationSettings>;

  abstract applicationName: string;
  //abstract license$: Observable<any>;
  //abstract userId$: Observable<string>;
  abstract sessionToken$: Observable<SessionToken>;
  abstract featureShowSiteUnderConstruction$: Observable<boolean>;
};
