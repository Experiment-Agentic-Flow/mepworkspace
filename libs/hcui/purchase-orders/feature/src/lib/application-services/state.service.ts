import { Site } from '@hcworkspace/shared/sites/data-access';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract isFeatureSites$: Observable<boolean>;
  abstract sites$: Observable<Site[]>;
}
