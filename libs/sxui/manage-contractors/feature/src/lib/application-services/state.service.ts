import { Observable } from 'rxjs';

export abstract class StateService {
  abstract isDistributorPortalEnabled$: Observable<boolean>;
}
