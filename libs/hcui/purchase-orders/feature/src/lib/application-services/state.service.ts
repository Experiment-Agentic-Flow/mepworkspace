import { Contact, Site } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract isFeatureSites$: Observable<boolean>;
  abstract sites$: Observable<Site[]>;  
  abstract contacts$: Observable<Contact[]>;

}
